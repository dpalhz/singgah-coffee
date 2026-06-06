import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { cache } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export { RBAC_ACCESS } from "@/lib/constants/admin-access";

type SessionUser = {
  id?: string;
  email?: string | null;
  role?: string;
};

export type CurrentAdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type PermissionSummary = {
  id: string;
  name: string;
  description: string | null;
  accessKey: string;
};

export type RolePermissionBreakdown = {
  inherited: PermissionSummary[];
  added: PermissionSummary[];
  removed: PermissionSummary[];
  effective: PermissionSummary[];
};

type PermissionCarrier = {
  permission: PermissionSummary;
};

type RoleGraph = {
  modules: {
    module: {
      permissions: PermissionCarrier[];
    };
  }[];
  permissions: (PermissionCarrier & {
    effect: "ALLOW" | "DENY";
  })[];
};

export class ForbiddenError extends Error {
  status = 403;

  constructor(accessKey: string) {
    super(`Missing permission: ${accessKey}`);
    this.name = "ForbiddenError";
  }
}

export class UnauthorizedError extends Error {
  status = 401;

  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

function sortPermissions(values: Iterable<PermissionSummary>) {
  return Array.from(values).sort((a, b) => a.accessKey.localeCompare(b.accessKey));
}

function putPermission(map: Map<string, PermissionSummary>, permission: PermissionSummary) {
  map.set(permission.id, permission);
}

function calculateRoleBreakdown(role: RoleGraph): RolePermissionBreakdown {
  const inherited = new Map<string, PermissionSummary>();
  const added = new Map<string, PermissionSummary>();
  const removed = new Map<string, PermissionSummary>();
  const effective = new Map<string, PermissionSummary>();

  for (const roleModule of role.modules) {
    for (const modulePermission of roleModule.module.permissions) {
      putPermission(inherited, modulePermission.permission);
      putPermission(effective, modulePermission.permission);
    }
  }

  for (const rolePermission of role.permissions) {
    if (rolePermission.effect === "ALLOW") {
      putPermission(added, rolePermission.permission);
      putPermission(effective, rolePermission.permission);
      continue;
    }

    putPermission(removed, rolePermission.permission);
    effective.delete(rolePermission.permission.id);
  }

  return {
    inherited: sortPermissions(inherited.values()),
    added: sortPermissions(added.values()),
    removed: sortPermissions(removed.values()),
    effective: sortPermissions(effective.values()),
  };
}

export const getCurrentAdminUser = cache(
  async function getCurrentAdminUser(): Promise<CurrentAdminUser> {
    const session = await requireAdmin();
    const sessionUser = session.user as SessionUser | undefined;
    const id = sessionUser?.id;
    const email = sessionUser?.email || undefined;
    const where: Prisma.AdminUserWhereInput | undefined =
      id && email ? { OR: [{ id }, { email }] } : id ? { id } : email ? { email } : undefined;

    if (!where) {
      throw new UnauthorizedError();
    }

    const user = await db.adminUser.findFirst({
      where,
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (!user?.isActive) {
      throw new UnauthorizedError();
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  },
);

export function isSuperAdmin(user: { role: string }) {
  return user.role === "SUPER_ADMIN";
}

export async function getRolePermissionBreakdown(roleId: string) {
  const role = await db.role.findUnique({
    where: { id: roleId },
    include: {
      modules: {
        include: {
          module: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
      permissions: {
        include: { permission: true },
      },
    },
  });

  if (!role) return null;

  return calculateRoleBreakdown(role);
}

export const getAdminUserEffectivePermissionKeys = cache(
  async function getAdminUserEffectivePermissionKeys(userId: string) {
    const user = await db.adminUser.findUnique({
      where: { id: userId },
      include: {
        roleAssignments: {
          include: {
            role: {
              include: {
                modules: {
                  include: {
                    module: {
                      include: {
                        permissions: {
                          include: { permission: true },
                        },
                      },
                    },
                  },
                },
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) return new Set<string>();

    if (isSuperAdmin(user)) {
      const permissions = await db.permission.findMany({ select: { accessKey: true } });
      return new Set(permissions.map((permission) => permission.accessKey));
    }

    const effective = new Set<string>();

    for (const assignment of user.roleAssignments) {
      const breakdown = calculateRoleBreakdown(assignment.role);
      for (const permission of breakdown.effective) {
        effective.add(permission.accessKey);
      }
    }

    return effective;
  },
);

export const getAdminUserEffectivePermissions = cache(
  async function getAdminUserEffectivePermissions(userId: string) {
    const keys = await getAdminUserEffectivePermissionKeys(userId);
    if (!keys.size) return [];

    return db.permission.findMany({
      where: { accessKey: { in: Array.from(keys) } },
      orderBy: { accessKey: "asc" },
    });
  },
);

export async function getAdminUsersEffectivePermissions(userIds: string[]) {
  type PermissionRow = Awaited<ReturnType<typeof db.permission.findMany>>[number];
  const result = new Map<string, PermissionRow[]>();
  if (!userIds.length) return result;

  const uniqueIds = Array.from(new Set(userIds));

  const users = await db.adminUser.findMany({
    where: { id: { in: uniqueIds } },
    include: {
      roleAssignments: {
        include: {
          role: {
            include: {
              modules: {
                include: {
                  module: {
                    include: {
                      permissions: {
                        include: { permission: true },
                      },
                    },
                  },
                },
              },
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  const hasSuperAdmin = users.some((user) => user.isActive && isSuperAdmin(user));
  const allPermissions: PermissionRow[] = hasSuperAdmin
    ? await db.permission.findMany({ orderBy: { accessKey: "asc" } })
    : [];

  const userKeyMap = new Map<string, Set<string>>();
  const neededKeys = new Set<string>();

  for (const user of users) {
    if (!user.isActive) {
      userKeyMap.set(user.id, new Set());
      continue;
    }

    if (isSuperAdmin(user)) {
      userKeyMap.set(user.id, new Set(allPermissions.map((p) => p.accessKey)));
      continue;
    }

    const keys = new Set<string>();
    for (const assignment of user.roleAssignments) {
      const breakdown = calculateRoleBreakdown(assignment.role);
      for (const permission of breakdown.effective) {
        keys.add(permission.accessKey);
        neededKeys.add(permission.accessKey);
      }
    }
    userKeyMap.set(user.id, keys);
  }

  const permissionsByKey = new Map<string, PermissionRow>();
  for (const permission of allPermissions) {
    permissionsByKey.set(permission.accessKey, permission);
  }
  if (neededKeys.size) {
    const rows = await db.permission.findMany({
      where: { accessKey: { in: Array.from(neededKeys) } },
      orderBy: { accessKey: "asc" },
    });
    for (const row of rows) {
      permissionsByKey.set(row.accessKey, row);
    }
  }

  for (const userId of uniqueIds) {
    const keys = userKeyMap.get(userId);
    if (!keys || !keys.size) {
      result.set(userId, []);
      continue;
    }
    const permissions = Array.from(keys)
      .sort((a, b) => a.localeCompare(b))
      .map((key) => permissionsByKey.get(key))
      .filter((value): value is PermissionRow => Boolean(value));
    result.set(userId, permissions);
  }

  return result;
}

export async function requirePermission(accessKey: string) {
  const user = await getCurrentAdminUser();
  if (isSuperAdmin(user)) return user;

  const effectivePermissions = await getAdminUserEffectivePermissionKeys(user.id);
  if (!effectivePermissions.has(accessKey)) {
    throw new ForbiddenError(accessKey);
  }

  return user;
}

export async function authorizeAdminAccess(accessKey: string) {
  try {
    await requirePermission(accessKey);
    return null;
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (
      error instanceof UnauthorizedError ||
      (error instanceof Error && error.message === "Unauthorized")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    throw error;
  }
}

function toJsonValue(value: unknown) {
  if (value === undefined) return undefined;
  if (value === null) return Prisma.JsonNull;
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function auditRbacChange({
  action,
  targetType,
  targetId,
  previousValue,
  newValue,
  actor,
}: {
  action: string;
  targetType: string;
  targetId?: string | null;
  previousValue?: unknown;
  newValue?: unknown;
  actor?: CurrentAdminUser | null;
}) {
  const resolvedActor = actor ?? (await getCurrentAdminUser().catch(() => null));

  await db.auditLog.create({
    data: {
      actorId: resolvedActor?.id,
      actorEmail: resolvedActor?.email,
      action,
      targetType,
      targetId,
      previousValue: toJsonValue(previousValue),
      newValue: toJsonValue(newValue),
    },
  });
}
