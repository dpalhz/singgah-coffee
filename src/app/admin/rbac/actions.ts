"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { RBAC_ACCESS, auditRbacChange, requirePermission } from "@/lib/rbac";

const RBAC_PATHS = [
  "/admin/rbac",
  "/admin/rbac/roles",
  "/admin/rbac/permissions",
  "/admin/rbac/modules",
  "/admin/rbac/user-assignments",
  "/admin/rbac/audit-logs",
];

function text(formData: FormData, name: string) {
  return String(formData.get(name) || "").trim();
}

function ids(formData: FormData, name: string) {
  return Array.from(new Set(formData.getAll(name).map(String).filter(Boolean)));
}

function requiredText(formData: FormData, name: string, errorMessage: string) {
  const value = text(formData, name);
  if (!value) throw new Error(errorMessage);
  return value;
}

function optionalBoolean(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function slugifyKey(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeAccessKey(value: string) {
  return value.toLowerCase().trim().replace(/\s+/g, "");
}

function validateAccessKey(value: string) {
  const accessKey = normalizeAccessKey(value);
  if (!/^admin(\.[a-z0-9][a-z0-9-]*){2,}$/.test(accessKey)) {
    throw new Error(t("admin.rbac.error.accessKeyFormat"));
  }

  const genericSegments = new Set(["crud", "manage"]);
  if (accessKey.split(".").some((segment) => genericSegments.has(segment))) {
    throw new Error(t("admin.rbac.error.accessKeySpecific"));
  }

  return accessKey;
}

function rbacToastUrl(pathname: string, message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ toast: message, toastType: type });
  return `${pathname}?${params.toString()}`;
}

function revalidateRbac() {
  for (const path of RBAC_PATHS) revalidatePath(path);
}

async function roleSnapshot(id: string) {
  return db.role.findUnique({
    where: { id },
    include: {
      modules: { include: { module: { select: { id: true, key: true, name: true } } } },
      permissions: {
        include: { permission: { select: { id: true, accessKey: true, name: true } } },
      },
      users: { include: { user: { select: { id: true, email: true, name: true } } } },
    },
  });
}

async function moduleSnapshot(id: string) {
  return db.module.findUnique({
    where: { id },
    include: {
      permissions: {
        include: { permission: { select: { id: true, accessKey: true, name: true } } },
      },
      roles: { include: { role: { select: { id: true, name: true } } } },
    },
  });
}

async function permissionSnapshot(id: string) {
  return db.permission.findUnique({
    where: { id },
    include: {
      modules: { include: { module: { select: { id: true, key: true, name: true } } } },
      roles: { include: { role: { select: { id: true, name: true } } } },
    },
  });
}

export async function createRole(formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.roleCreate);
  const name = requiredText(formData, "name", t("admin.rbac.error.roleNameRequired"));
  const description = text(formData, "description") || null;

  const role = await db.role.create({
    data: { name, description },
    select: { id: true, name: true, description: true },
  });

  await auditRbacChange({
    actor,
    action: "role.created",
    targetType: "role",
    targetId: role.id,
    newValue: role,
  });

  revalidateRbac();
  redirect(rbacToastUrl(`/admin/rbac/roles/${role.id}`, t("admin.rbac.toast.roleCreated")));
}

export async function updateRole(id: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.roleEdit);
  const previousValue = await roleSnapshot(id);
  if (!previousValue) redirect("/admin/rbac/roles");

  const role = await db.role.update({
    where: { id },
    data: {
      name: requiredText(formData, "name", t("admin.rbac.error.roleNameRequired")),
      description: text(formData, "description") || null,
    },
  });

  await auditRbacChange({
    actor,
    action: "role.updated",
    targetType: "role",
    targetId: id,
    previousValue,
    newValue: await roleSnapshot(id),
  });

  revalidateRbac();
  redirect(rbacToastUrl(`/admin/rbac/roles/${role.id}`, t("admin.rbac.toast.roleSaved")));
}

export async function deleteRole(id: string) {
  const actor = await requirePermission(RBAC_ACCESS.roleDelete);
  const previousValue = await roleSnapshot(id);
  if (!previousValue) redirect("/admin/rbac/roles");

  await db.role.delete({ where: { id } });
  await auditRbacChange({
    actor,
    action: "role.deleted",
    targetType: "role",
    targetId: id,
    previousValue,
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/roles", t("admin.rbac.toast.roleDeleted")));
}

export async function updateRoleModules(roleId: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.roleEdit);
  const previousValue = await roleSnapshot(roleId);
  if (!previousValue) redirect("/admin/rbac/roles");

  const moduleIds = ids(formData, "moduleIds");
  await db.$transaction(async (tx) => {
    await tx.roleModule.deleteMany({ where: { roleId } });
    if (moduleIds.length) {
      await tx.roleModule.createMany({
        data: moduleIds.map((moduleId) => ({ roleId, moduleId })),
        skipDuplicates: true,
      });
    }
  });

  await auditRbacChange({
    actor,
    action: "role.modules.updated",
    targetType: "role",
    targetId: roleId,
    previousValue,
    newValue: await roleSnapshot(roleId),
  });

  revalidateRbac();
  redirect(rbacToastUrl(`/admin/rbac/roles/${roleId}`, t("admin.rbac.toast.roleModulesSaved")));
}

export async function updateRolePermissionOverrides(roleId: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.roleEdit);
  const previousValue = await roleSnapshot(roleId);
  if (!previousValue) redirect("/admin/rbac/roles");

  const removedPermissionIds = ids(formData, "removedPermissionIds");
  const removedSet = new Set(removedPermissionIds);
  const addedPermissionIds = ids(formData, "addedPermissionIds").filter(
    (permissionId) => !removedSet.has(permissionId),
  );

  const data = [
    ...addedPermissionIds.map((permissionId) => ({
      roleId,
      permissionId,
      effect: "ALLOW" as const,
    })),
    ...removedPermissionIds.map((permissionId) => ({
      roleId,
      permissionId,
      effect: "DENY" as const,
    })),
  ];

  await db.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({ where: { roleId } });
    if (data.length) {
      await tx.rolePermission.createMany({ data, skipDuplicates: true });
    }
  });

  await auditRbacChange({
    actor,
    action: "role.permissions.updated",
    targetType: "role",
    targetId: roleId,
    previousValue,
    newValue: await roleSnapshot(roleId),
  });

  revalidateRbac();
  redirect(rbacToastUrl(`/admin/rbac/roles/${roleId}`, t("admin.rbac.toast.rolePermissionsSaved")));
}

export async function createModule(formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.moduleCreate);
  const name = requiredText(formData, "name", t("admin.rbac.error.moduleNameRequired"));
  const key = slugifyKey(text(formData, "key") || name);
  if (!key) throw new Error(t("admin.rbac.error.moduleKeyRequired"));

  const rbacModule = await db.module.create({
    data: {
      key,
      name,
      description: text(formData, "description") || null,
    },
  });

  await auditRbacChange({
    actor,
    action: "module.created",
    targetType: "module",
    targetId: rbacModule.id,
    newValue: rbacModule,
  });

  revalidateRbac();
  redirect(
    rbacToastUrl(`/admin/rbac/modules/${rbacModule.id}`, t("admin.rbac.toast.moduleCreated")),
  );
}

export async function updateModule(id: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.moduleEdit);
  const previousValue = await moduleSnapshot(id);
  if (!previousValue) redirect("/admin/rbac/modules");

  const name = requiredText(formData, "name", t("admin.rbac.error.moduleNameRequired"));
  const key = slugifyKey(text(formData, "key") || name);
  if (!key) throw new Error(t("admin.rbac.error.moduleKeyRequired"));

  await db.module.update({
    where: { id },
    data: {
      key,
      name,
      description: text(formData, "description") || null,
    },
  });

  await auditRbacChange({
    actor,
    action: "module.updated",
    targetType: "module",
    targetId: id,
    previousValue,
    newValue: await moduleSnapshot(id),
  });

  revalidateRbac();
  redirect(rbacToastUrl(`/admin/rbac/modules/${id}`, t("admin.rbac.toast.moduleSaved")));
}

export async function updateModulePermissions(moduleId: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.moduleEdit);
  const previousValue = await moduleSnapshot(moduleId);
  if (!previousValue) redirect("/admin/rbac/modules");

  const permissionIds = ids(formData, "permissionIds");
  await db.$transaction(async (tx) => {
    await tx.modulePermission.deleteMany({ where: { moduleId } });
    if (permissionIds.length) {
      await tx.modulePermission.createMany({
        data: permissionIds.map((permissionId) => ({ moduleId, permissionId })),
        skipDuplicates: true,
      });
    }
  });

  await auditRbacChange({
    actor,
    action: "module.permissions.updated",
    targetType: "module",
    targetId: moduleId,
    previousValue,
    newValue: await moduleSnapshot(moduleId),
  });

  revalidateRbac();
  redirect(
    rbacToastUrl(`/admin/rbac/modules/${moduleId}`, t("admin.rbac.toast.modulePermissionsSaved")),
  );
}

export async function deleteModule(id: string) {
  const actor = await requirePermission(RBAC_ACCESS.moduleDelete);
  const previousValue = await moduleSnapshot(id);
  if (!previousValue) redirect("/admin/rbac/modules");

  await db.module.delete({ where: { id } });
  await auditRbacChange({
    actor,
    action: "module.deleted",
    targetType: "module",
    targetId: id,
    previousValue,
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/modules", t("admin.rbac.toast.moduleDeleted")));
}

export async function createPermission(formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.permissionCreate);
  const accessKey = validateAccessKey(
    requiredText(formData, "accessKey", t("admin.rbac.error.accessKeyRequired")),
  );
  const moduleIds = ids(formData, "moduleIds");

  const permission = await db.$transaction(async (tx) => {
    const created = await tx.permission.create({
      data: {
        name: requiredText(formData, "name", t("admin.rbac.error.permissionNameRequired")),
        accessKey,
        description: text(formData, "description") || null,
      },
    });

    if (moduleIds.length) {
      await tx.modulePermission.createMany({
        data: moduleIds.map((moduleId) => ({ moduleId, permissionId: created.id })),
        skipDuplicates: true,
      });
    }

    return created;
  });

  await auditRbacChange({
    actor,
    action: "permission.created",
    targetType: "permission",
    targetId: permission.id,
    newValue: await permissionSnapshot(permission.id),
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/permissions", t("admin.rbac.toast.permissionCreated")));
}

export async function updatePermission(id: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.permissionEdit);
  const previousValue = await permissionSnapshot(id);
  if (!previousValue) redirect("/admin/rbac/permissions");

  const moduleIds = ids(formData, "moduleIds");
  await db.$transaction(async (tx) => {
    await tx.permission.update({
      where: { id },
      data: {
        name: requiredText(formData, "name", t("admin.rbac.error.permissionNameRequired")),
        accessKey: validateAccessKey(
          requiredText(formData, "accessKey", t("admin.rbac.error.accessKeyRequired")),
        ),
        description: text(formData, "description") || null,
      },
    });
    await tx.modulePermission.deleteMany({ where: { permissionId: id } });
    if (moduleIds.length) {
      await tx.modulePermission.createMany({
        data: moduleIds.map((moduleId) => ({ moduleId, permissionId: id })),
        skipDuplicates: true,
      });
    }
  });

  await auditRbacChange({
    actor,
    action: "permission.updated",
    targetType: "permission",
    targetId: id,
    previousValue,
    newValue: await permissionSnapshot(id),
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/permissions", t("admin.rbac.toast.permissionSaved")));
}

export async function deletePermission(id: string) {
  const actor = await requirePermission(RBAC_ACCESS.permissionDelete);
  const previousValue = await permissionSnapshot(id);
  if (!previousValue) redirect("/admin/rbac/permissions");

  await db.permission.delete({ where: { id } });
  await auditRbacChange({
    actor,
    action: "permission.deleted",
    targetType: "permission",
    targetId: id,
    previousValue,
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/permissions", t("admin.rbac.toast.permissionDeleted")));
}

export async function updateUserRoles(userId: string, formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.userAssignmentEdit);
  const previousValue = await db.adminUser.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      roleAssignments: { include: { role: { select: { id: true, name: true } } } },
    },
  });
  if (!previousValue) redirect("/admin/rbac/user-assignments");

  const roleIds = ids(formData, "roleIds");
  await db.$transaction(async (tx) => {
    await tx.adminUserRole.deleteMany({ where: { userId } });
    if (roleIds.length) {
      await tx.adminUserRole.createMany({
        data: roleIds.map((roleId) => ({ userId, roleId })),
        skipDuplicates: true,
      });
    }
  });

  const newValue = await db.adminUser.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      roleAssignments: { include: { role: { select: { id: true, name: true } } } },
    },
  });

  await auditRbacChange({
    actor,
    action: "user_roles.updated",
    targetType: "admin_user",
    targetId: userId,
    previousValue,
    newValue,
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/user-assignments", t("admin.rbac.toast.userRolesSaved")));
}

export async function createAdminUser(formData: FormData) {
  const actor = await requirePermission(RBAC_ACCESS.userAssignmentCreate);
  if (actor.role !== "SUPER_ADMIN") {
    throw new Error(t("admin.rbac.error.superAdminOnly"));
  }

  const name = requiredText(formData, "name", t("admin.rbac.error.adminUserNameRequired"));
  const email = requiredText(formData, "email", t("admin.rbac.error.adminUserEmailRequired"))
    .toLowerCase()
    .trim();
  const password = requiredText(
    formData,
    "password",
    t("admin.rbac.error.adminUserPasswordRequired"),
  );
  const confirmPassword = requiredText(
    formData,
    "confirmPassword",
    t("admin.rbac.error.adminUserConfirmPasswordRequired"),
  );

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(t("admin.rbac.error.adminUserEmailInvalid"));
  }

  if (password.length < 8) {
    throw new Error(t("admin.rbac.error.adminUserPasswordLength"));
  }

  if (password !== confirmPassword) {
    throw new Error(t("admin.rbac.error.adminUserPasswordMismatch"));
  }

  const roleIds = ids(formData, "roleIds");
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await db.$transaction(async (tx) => {
      const createdUser = await tx.adminUser.create({
        data: {
          name,
          email,
          passwordHash,
          role: "ADMIN",
          isActive: optionalBoolean(formData, "isActive"),
        },
        select: { id: true, name: true, email: true, role: true, isActive: true },
      });

      if (roleIds.length) {
        await tx.adminUserRole.createMany({
          data: roleIds.map((roleId) => ({ userId: createdUser.id, roleId })),
          skipDuplicates: true,
        });
      }

      return createdUser;
    });

    const newValue = await db.adminUser.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        roleAssignments: { include: { role: { select: { id: true, name: true } } } },
      },
    });

    await auditRbacChange({
      actor,
      action: "admin_user.created",
      targetType: "admin_user",
      targetId: user.id,
      newValue,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new Error(t("admin.rbac.error.adminUserEmailExists"));
    }
    throw error;
  }

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/user-assignments", t("admin.rbac.toast.adminUserCreated")));
}

export async function clearAuditLogs() {
  const actor = await requirePermission(RBAC_ACCESS.auditLogList);
  const result = await db.auditLog.deleteMany({
    where: {
      createdAt: {
        lt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365),
      },
    },
  });

  await auditRbacChange({
    actor,
    action: "audit_logs.retention_pruned",
    targetType: "audit_log",
    newValue: { deletedCount: result.count, retentionDays: 365 },
  });

  revalidateRbac();
  redirect(rbacToastUrl("/admin/rbac/audit-logs", t("admin.rbac.toast.auditPruned")));
}
