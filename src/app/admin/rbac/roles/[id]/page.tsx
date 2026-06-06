import { notFound } from "next/navigation";
import { ArrowLeft, KeyRound, Layers3, Save, ShieldCheck } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, TBody, Td, THead, Th, Tr } from "@/components/admin/DataTable";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { SearchableCheckboxList } from "@/components/admin/rbac/SearchableCheckboxList";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { formatText, t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { getRolePermissionBreakdown, type PermissionSummary } from "@/lib/rbac";
import { updateRole, updateRoleModules, updateRolePermissionOverrides } from "../../actions";

function PermissionList({
  empty,
  permissions,
  variant = "neutral",
}: {
  empty: string;
  permissions: PermissionSummary[];
  variant?: "accent" | "danger" | "neutral" | "success";
}) {
  const variantLabel = {
    accent: t("admin.rbac.roles.badgeInherited"),
    danger: t("admin.rbac.roles.badgeRemoved"),
    neutral: t("admin.rbac.roles.badgeEffective"),
    success: t("admin.rbac.roles.badgeAdded"),
  }[variant];

  if (!permissions.length) {
    return <p className="subtle text-sm font-semibold">{empty}</p>;
  }

  return (
    <div className="grid gap-2">
      {permissions.map((permission) => (
        <div
          className="border-line flex min-w-0 flex-wrap items-start justify-between gap-3 rounded-lg border p-3"
          key={permission.id}
        >
          <div className="min-w-0">
            <p className="font-black">{permission.name}</p>
            <code className="mt-1 inline-block max-w-full rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs break-all">
              {permission.accessKey}
            </code>
          </div>
          <StatusBadge variant={variant}>{variantLabel}</StatusBadge>
        </div>
      ))}
    </div>
  );
}

export default async function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(RBAC_ACCESS.roleDetail);
  if (denied) return denied;
  const { id } = await params;

  const [role, modules, permissions, breakdown] = await Promise.all([
    db.role.findUnique({
      where: { id },
      include: {
        modules: { include: { module: true }, orderBy: { module: { name: "asc" } } },
        permissions: { include: { permission: true } },
        users: { include: { user: true }, orderBy: { user: { email: "asc" } } },
      },
    }),
    db.module.findMany({
      include: { _count: { select: { permissions: true } } },
      orderBy: { name: "asc" },
    }),
    db.permission.findMany({
      include: { modules: { include: { module: true } } },
      orderBy: { accessKey: "asc" },
    }),
    getRolePermissionBreakdown(id),
  ]);

  if (!role || !breakdown) notFound();

  const inheritedPermissionIds = new Set(breakdown.inherited.map((permission) => permission.id));
  const moduleItems = modules.map((module) => ({
    id: module.id,
    title: module.name,
    subtitle: module.key,
    description: module.description,
    badge: formatText("admin.rbac.common.countPermission", {
      count: String(module._count.permissions),
    }),
  }));
  const permissionItems = permissions.map((permission) => ({
    id: permission.id,
    title: permission.name,
    subtitle: permission.accessKey,
    description: permission.description,
    badge:
      permission.modules.map((item) => item.module.name).join(", ") ||
      t("admin.rbac.modules.emptyPermissionBadge"),
  }));
  const inheritedPermissionItems = permissionItems.filter((permission) =>
    inheritedPermissionIds.has(permission.id),
  );

  return (
    <AdminShell title={role.name}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            href="/admin/rbac/roles"
            prefix={<ArrowLeft className="h-4 w-4" />}
            variant="ghost"
          >
            {t("admin.rbac.roles.back")}
          </Button>
          <div className="flex flex-wrap gap-2">
            <StatusBadge variant="accent">
              {formatText("admin.rbac.common.countModule", {
                count: String(role.modules.length),
              })}
            </StatusBadge>
            <StatusBadge variant="success">
              {formatText("admin.rbac.common.countEffectiveAccess", {
                count: String(breakdown.effective.length),
              })}
            </StatusBadge>
            <StatusBadge variant="neutral">
              {formatText("admin.rbac.common.countUser", {
                count: String(role.users.length),
              })}
            </StatusBadge>
          </div>
        </div>

        <section className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
          <form action={updateRole.bind(null, role.id)} className="card grid h-fit gap-4 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-black">{t("admin.rbac.roles.detailTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.roles.detailDescription")}</p>
              </div>
            </div>
            <Field htmlFor="name" label={t("admin.rbac.roles.name")} required>
              <Input defaultValue={role.name} id="name" name="name" required />
            </Field>
            <Field htmlFor="description" label={t("admin.rbac.common.description")}>
              <Textarea defaultValue={role.description || ""} id="description" name="description" />
            </Field>
            <Button prefix={<Save className="h-4 w-4" />} type="submit" variant="primary">
              {t("admin.rbac.roles.save")}
            </Button>
          </form>

          <div className="card grid gap-5 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
                <Layers3 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-black">{t("admin.rbac.roles.assignedModulesTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.roles.assignedModulesDescription")}</p>
              </div>
            </div>
            <form action={updateRoleModules.bind(null, role.id)} className="grid gap-4">
              <SearchableCheckboxList
                defaultSelectedIds={role.modules.map((item) => item.moduleId)}
                items={moduleItems}
                name="moduleIds"
              />
              <Button type="submit" variant="primary">
                {t("admin.rbac.modules.save")}
              </Button>
            </form>
          </div>
        </section>

        <section className="card grid gap-5 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-black">{t("admin.rbac.roles.overrideTitle")}</h2>
              <p className="subtle text-sm">{t("admin.rbac.roles.overrideDescription")}</p>
            </div>
          </div>
          <form
            action={updateRolePermissionOverrides.bind(null, role.id)}
            className="grid gap-6 lg:grid-cols-2"
          >
            <div className="grid gap-3">
              <h3 className="font-black">{t("admin.rbac.roles.addedPermissions")}</h3>
              <SearchableCheckboxList
                defaultSelectedIds={breakdown.added.map((permission) => permission.id)}
                items={permissionItems}
                name="addedPermissionIds"
              />
            </div>
            <div className="grid gap-3">
              <h3 className="font-black">{t("admin.rbac.roles.removedPermissions")}</h3>
              <SearchableCheckboxList
                defaultSelectedIds={breakdown.removed.map((permission) => permission.id)}
                emptyLabel={t("admin.rbac.roles.emptyRemovedPicker")}
                items={inheritedPermissionItems}
                name="removedPermissionIds"
              />
            </div>
            <div className="lg:col-span-2">
              <Button type="submit" variant="primary">
                {t("admin.rbac.roles.saveOverrides")}
              </Button>
            </div>
          </form>
        </section>

        <section className="grid gap-6 xl:grid-cols-4">
          <div className="card grid gap-4 p-5">
            <h2 className="font-black">{t("admin.rbac.roles.inheritedPermissions")}</h2>
            <PermissionList
              empty={t("admin.rbac.roles.emptyInherited")}
              permissions={breakdown.inherited}
              variant="accent"
            />
          </div>
          <div className="card grid gap-4 p-5">
            <h2 className="font-black">{t("admin.rbac.roles.addedPermissions")}</h2>
            <PermissionList
              empty={t("admin.rbac.roles.emptyAdded")}
              permissions={breakdown.added}
              variant="success"
            />
          </div>
          <div className="card grid gap-4 p-5">
            <h2 className="font-black">{t("admin.rbac.roles.removedPermissions")}</h2>
            <PermissionList
              empty={t("admin.rbac.roles.emptyRemoved")}
              permissions={breakdown.removed}
              variant="danger"
            />
          </div>
          <div className="card grid gap-4 p-5">
            <h2 className="font-black">{t("admin.rbac.roles.effectivePermissions")}</h2>
            <PermissionList
              empty={t("admin.rbac.roles.emptyEffective")}
              permissions={breakdown.effective}
              variant="neutral"
            />
          </div>
        </section>

        <section className="grid gap-4">
          <div>
            <h2 className="text-xl font-black">{t("admin.rbac.roles.installedUsers")}</h2>
            <p className="subtle mt-1 text-sm">{t("admin.rbac.roles.installedUsersDescription")}</p>
          </div>
          <DataTable>
            <THead>
              <Tr className="hover:bg-transparent">
                <Th>{t("admin.rbac.common.user")}</Th>
                <Th>{t("admin.rbac.common.email")}</Th>
                <Th>{t("admin.rbac.roles.accountType")}</Th>
              </Tr>
            </THead>
            <TBody>
              {role.users.length ? (
                role.users.map((assignment) => (
                  <Tr key={assignment.id}>
                    <Td label={t("admin.rbac.common.user")}>{assignment.user.name}</Td>
                    <Td label={t("admin.rbac.common.email")}>{assignment.user.email}</Td>
                    <Td label={t("admin.rbac.roles.accountType")}>
                      <StatusBadge
                        variant={assignment.user.role === "SUPER_ADMIN" ? "danger" : "neutral"}
                      >
                        {assignment.user.role}
                      </StatusBadge>
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={3}>{t("admin.rbac.roles.emptyUsers")}</Td>
                </Tr>
              )}
            </TBody>
          </DataTable>
        </section>
      </div>
    </AdminShell>
  );
}
