import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const RBAC_ACCESS = {
  dashboardView: "admin.rbac.dashboard.view",
  roleList: "admin.rbac.role.list",
  roleDetail: "admin.rbac.role.detail",
  roleCreate: "admin.rbac.role.create",
  roleEdit: "admin.rbac.role.edit",
  roleDelete: "admin.rbac.role.delete",
  permissionList: "admin.rbac.permission.list",
  permissionDetail: "admin.rbac.permission.detail",
  permissionCreate: "admin.rbac.permission.create",
  permissionEdit: "admin.rbac.permission.edit",
  permissionDelete: "admin.rbac.permission.delete",
  moduleList: "admin.rbac.module.list",
  moduleDetail: "admin.rbac.module.detail",
  moduleCreate: "admin.rbac.module.create",
  moduleEdit: "admin.rbac.module.edit",
  moduleDelete: "admin.rbac.module.delete",
  userAssignmentList: "admin.rbac.user-assignment.list",
  userAssignmentCreate: "admin.rbac.user-assignment.create",
  userAssignmentEdit: "admin.rbac.user-assignment.edit",
  auditLogList: "admin.rbac.audit-log.list",
} as const;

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

export async function getCurrentAdminUser(): Promise<CurrentAdminUser> {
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
}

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

export async function getAdminUserEffectivePermissionKeys(userId: string) {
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
}

export async function getAdminUserEffectivePermissions(userId: string) {
  const keys = await getAdminUserEffectivePermissionKeys(userId);
  if (!keys.size) return [];

  return db.permission.findMany({
    where: { accessKey: { in: Array.from(keys) } },
    orderBy: { accessKey: "asc" },
  });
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
    const isForbidden = error instanceof ForbiddenError;
    return NextResponse.json(
      { error: isForbidden ? "Forbidden" : "Unauthorized" },
      { status: isForbidden ? 403 : 401 },
    );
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
