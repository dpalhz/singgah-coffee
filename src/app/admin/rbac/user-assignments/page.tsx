import { Plus, Search, ShieldCheck, Users } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RbacCreateModal } from "@/components/admin/rbac/RbacCreateModal";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { SearchableCheckboxList } from "@/components/admin/rbac/SearchableCheckboxList";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { formatText, t } from "@/lib/i18n";
import { getAdminUserEffectivePermissions, getCurrentAdminUser } from "@/lib/rbac";
import { requirePagePermission } from "@/lib/rbac-page";
import { createAdminUser, updateUserRoles } from "../actions";

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function UserAssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(RBAC_ACCESS.userAssignmentList);
  if (denied) return denied;
  const currentUser = await getCurrentAdminUser();
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";

  const [users, roles] = await Promise.all([
    db.adminUser.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: {
        roleAssignments: {
          include: { role: true },
          orderBy: { role: { name: "asc" } },
        },
      },
      orderBy: { email: "asc" },
    }),
    db.role.findMany({
      include: {
        _count: {
          select: { modules: true, permissions: true },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  const effectivePermissionsByUser = new Map(
    await Promise.all(
      users.map(
        async (user) => [user.id, await getAdminUserEffectivePermissions(user.id)] as const,
      ),
    ),
  );

  const roleItems = roles.map((role) => ({
    id: role.id,
    title: role.name,
    subtitle: `${formatText("admin.rbac.common.countModule", {
      count: String(role._count.modules),
    })} · ${formatText("admin.rbac.common.countOverride", {
      count: String(role._count.permissions),
    })}`,
    description: role.description,
  }));

  return (
    <AdminShell title={t("admin.rbac.userAssignments.title")}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <div className="card grid gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
              <Users className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-black">{t("admin.rbac.userAssignments.heading")}</h2>
              <p className="subtle text-sm">{t("admin.rbac.userAssignments.description")}</p>
            </div>
            {currentUser.role === "SUPER_ADMIN" ? (
              <RbacCreateModal
                description={t("admin.rbac.userAssignments.createDescription")}
                title={t("admin.rbac.userAssignments.createTitle")}
                triggerLabel={t("admin.rbac.userAssignments.createTrigger")}
                triggerPrefix={<Plus className="h-4 w-4" />}
              >
                <form action={createAdminUser} className="grid gap-4">
                  <Field htmlFor="name" label={t("admin.rbac.userAssignments.name")} required>
                    <Input
                      id="name"
                      name="name"
                      placeholder={t("admin.rbac.userAssignments.namePlaceholder")}
                      required
                    />
                  </Field>
                  <Field htmlFor="email" label={t("admin.rbac.common.email")} required>
                    <Input
                      id="email"
                      name="email"
                      placeholder={t("admin.rbac.userAssignments.emailPlaceholder")}
                      required
                      type="email"
                    />
                  </Field>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field
                      description={t("admin.rbac.userAssignments.passwordHint")}
                      htmlFor="password"
                      label={t("admin.rbac.userAssignments.password")}
                      required
                    >
                      <Input id="password" name="password" required type="password" />
                    </Field>
                    <Field
                      htmlFor="confirmPassword"
                      label={t("admin.rbac.userAssignments.confirmPassword")}
                      required
                    >
                      <Input id="confirmPassword" name="confirmPassword" required type="password" />
                    </Field>
                  </div>
                  <Field label={t("admin.rbac.userAssignments.initialRoles")}>
                    <SearchableCheckboxList
                      emptyLabel={t("admin.rbac.userAssignments.emptyRoles")}
                      items={roleItems}
                      name="roleIds"
                    />
                  </Field>
                  <label className="flex items-center gap-3 rounded-lg border border-[var(--line)] p-3 text-sm font-bold">
                    <input defaultChecked name="isActive" type="checkbox" />
                    <span>{t("admin.rbac.userAssignments.activeByDefault")}</span>
                  </label>
                  <p className="subtle rounded-lg bg-[var(--surface)] p-3 text-sm font-semibold">
                    {t("admin.rbac.userAssignments.superAdminCreateHint")}
                  </p>
                  <Button type="submit" variant="primary">
                    {t("admin.rbac.userAssignments.saveUser")}
                  </Button>
                </form>
              </RbacCreateModal>
            ) : null}
          </div>
          <form className="grid gap-3 md:grid-cols-[1fr_auto]">
            <Input
              defaultValue={q}
              name="q"
              placeholder={t("admin.rbac.userAssignments.searchPlaceholder")}
              prefix={<Search className="h-4 w-4" />}
            />
            <Button type="submit" variant="secondary">
              {t("admin.rbac.common.search")}
            </Button>
          </form>
        </div>

        <section className="grid gap-5">
          {users.length ? (
            users.map((user) => {
              const effectivePermissions = effectivePermissionsByUser.get(user.id) || [];
              const assignedRoleIds = user.roleAssignments.map((assignment) => assignment.roleId);

              return (
                <article className="card grid gap-5 p-5" key={user.id}>
                  <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-black">{user.name}</h2>
                        <StatusBadge variant={user.role === "SUPER_ADMIN" ? "danger" : "neutral"}>
                          {user.role}
                        </StatusBadge>
                        {!user.isActive ? (
                          <StatusBadge variant="danger">
                            {t("admin.rbac.userAssignments.inactive")}
                          </StatusBadge>
                        ) : null}
                      </div>
                      <p className="subtle mt-1 text-sm font-semibold">{user.email}</p>
                      {user.role === "SUPER_ADMIN" ? (
                        <p className="mt-3 rounded-lg bg-[var(--surface)] p-3 text-sm font-bold">
                          {t("admin.rbac.userAssignments.superAdminHint")}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge variant="accent">
                        {formatText("admin.rbac.common.countRole", {
                          count: String(assignedRoleIds.length),
                        })}
                      </StatusBadge>
                      <StatusBadge variant="success">
                        {formatText("admin.rbac.common.countEffectiveAccess", {
                          count: String(effectivePermissions.length),
                        })}
                      </StatusBadge>
                    </div>
                  </div>

                  <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
                    <form action={updateUserRoles.bind(null, user.id)} className="grid gap-3">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" />
                        <h3 className="font-black">
                          {t("admin.rbac.userAssignments.assignedRoles")}
                        </h3>
                      </div>
                      <SearchableCheckboxList
                        defaultSelectedIds={assignedRoleIds}
                        emptyLabel={t("admin.rbac.userAssignments.emptyRoles")}
                        items={roleItems}
                        name="roleIds"
                      />
                      <Button type="submit" variant="primary">
                        {t("admin.rbac.roles.save")}
                      </Button>
                    </form>

                    <div className="grid h-fit gap-3">
                      <h3 className="font-black">
                        {t("admin.rbac.userAssignments.effectivePermissions")}
                      </h3>
                      <div className="grid max-h-[28rem] gap-2 overflow-y-auto pr-1">
                        {effectivePermissions.length ? (
                          effectivePermissions.map((permission) => (
                            <div className="border-line rounded-lg border p-3" key={permission.id}>
                              <p className="font-black">{permission.name}</p>
                              <code className="mt-1 inline-block max-w-full rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs break-all">
                                {permission.accessKey}
                              </code>
                            </div>
                          ))
                        ) : (
                          <p className="subtle rounded-lg border border-[var(--line)] p-3 text-sm font-semibold">
                            {t("admin.rbac.userAssignments.emptyEffective")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="card p-5 text-sm font-semibold text-[var(--muted)]">
              {t("admin.rbac.userAssignments.emptyUsers")}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
