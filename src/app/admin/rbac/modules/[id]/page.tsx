import { notFound } from "next/navigation";
import { ArrowLeft, KeyRound, Layers3, Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, TBody, Td, THead, Th, Tr } from "@/components/admin/DataTable";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { SearchableCheckboxList } from "@/components/admin/rbac/SearchableCheckboxList";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { updateModule, updateModulePermissions } from "../../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function ModuleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(RBAC_ACCESS.moduleDetail);
  if (denied) return denied;
  const { id } = await params;

  const [module, permissions] = await Promise.all([
    db.module.findUnique({
      where: { id },
      include: {
        permissions: {
          include: { permission: true },
          orderBy: { permission: { accessKey: "asc" } },
        },
        roles: {
          include: { role: true },
          orderBy: { role: { name: "asc" } },
        },
      },
    }),
    db.permission.findMany({
      include: { modules: { include: { module: true } } },
      orderBy: { accessKey: "asc" },
    }),
  ]);

  if (!module) notFound();

  const permissionItems = permissions.map((permission) => ({
    id: permission.id,
    title: permission.name,
    subtitle: permission.accessKey,
    description: permission.description,
    badge:
      permission.modules.map((item) => item.module.name).join(", ") ||
      t("admin.rbac.modules.emptyPermissionBadge"),
  }));

  return (
    <AdminShell title={module.name}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            href="/admin/rbac/modules"
            prefix={<ArrowLeft className="h-4 w-4" />}
            variant="ghost"
          >
            {t("admin.rbac.modules.back")}
          </Button>
          <div className="flex flex-wrap gap-2">
            <StatusBadge variant="accent">
              {formatText("admin.rbac.common.countPermission", {
                count: String(module.permissions.length),
              })}
            </StatusBadge>
            <StatusBadge variant="neutral">
              {formatText("admin.rbac.common.countRole", { count: String(module.roles.length) })}
            </StatusBadge>
          </div>
        </div>

        <section className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
          <form action={updateModule.bind(null, module.id)} className="card grid h-fit gap-4 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
                <Layers3 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-black">{t("admin.rbac.modules.detailTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.modules.detailDescription")}</p>
              </div>
            </div>
            <Field htmlFor="name" label={t("admin.rbac.modules.name")} required>
              <Input defaultValue={module.name} id="name" name="name" required />
            </Field>
            <Field htmlFor="key" label={t("admin.rbac.modules.key")} required>
              <Input defaultValue={module.key} id="key" name="key" required />
            </Field>
            <Field htmlFor="description" label={t("admin.rbac.common.description")}>
              <Textarea
                defaultValue={module.description || ""}
                id="description"
                name="description"
              />
            </Field>
            <Button prefix={<Save className="h-4 w-4" />} type="submit" variant="primary">
              {t("admin.rbac.modules.save")}
            </Button>
          </form>

          <form
            action={updateModulePermissions.bind(null, module.id)}
            className="card grid gap-5 p-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-black">{t("admin.rbac.modules.permissionsTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.modules.permissionsDescription")}</p>
              </div>
            </div>
            <SearchableCheckboxList
              defaultSelectedIds={module.permissions.map((item) => item.permissionId)}
              items={permissionItems}
              name="permissionIds"
            />
            <Button type="submit" variant="primary">
              {t("admin.rbac.permissions.save")}
            </Button>
          </form>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <div className="grid gap-4">
            <div>
              <h2 className="text-xl font-black">{t("admin.rbac.modules.currentAccessKeys")}</h2>
              <p className="subtle mt-1 text-sm">
                {t("admin.rbac.modules.currentAccessKeysDescription")}
              </p>
            </div>
            <DataTable>
              <THead>
                <Tr className="hover:bg-transparent">
                  <Th>{t("admin.rbac.common.name")}</Th>
                  <Th>{t("admin.rbac.common.accessKey")}</Th>
                  <Th>{t("admin.rbac.common.updatedAt")}</Th>
                </Tr>
              </THead>
              <TBody>
                {module.permissions.length ? (
                  module.permissions.map(({ permission }) => (
                    <Tr key={permission.id}>
                      <Td label={t("admin.rbac.common.name")}>{permission.name}</Td>
                      <Td label={t("admin.rbac.common.accessKey")}>
                        <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs">
                          {permission.accessKey}
                        </code>
                      </Td>
                      <Td label={t("admin.rbac.common.updatedAt")}>
                        {formatDate(permission.updatedAt)}
                      </Td>
                    </Tr>
                  ))
                ) : (
                  <Tr>
                    <Td colSpan={3}>{t("admin.rbac.modules.emptyCurrentPermissions")}</Td>
                  </Tr>
                )}
              </TBody>
            </DataTable>
          </div>

          <div className="grid gap-4">
            <div>
              <h2 className="text-xl font-black">{t("admin.rbac.modules.rolesUsingTitle")}</h2>
              <p className="subtle mt-1 text-sm">{t("admin.rbac.modules.rolesUsingDescription")}</p>
            </div>
            <DataTable>
              <THead>
                <Tr className="hover:bg-transparent">
                  <Th>{t("admin.rbac.nav.roles")}</Th>
                  <Th>{t("admin.rbac.common.description")}</Th>
                </Tr>
              </THead>
              <TBody>
                {module.roles.length ? (
                  module.roles.map(({ role }) => (
                    <Tr key={role.id}>
                      <Td label={t("admin.rbac.nav.roles")}>
                        <a
                          className="font-black hover:underline"
                          href={`/admin/rbac/roles/${role.id}`}
                        >
                          {role.name}
                        </a>
                      </Td>
                      <Td label={t("admin.rbac.common.description")}>
                        {role.description || t("admin.rbac.common.none")}
                      </Td>
                    </Tr>
                  ))
                ) : (
                  <Tr>
                    <Td colSpan={2}>{t("admin.rbac.modules.emptyRolesUsing")}</Td>
                  </Tr>
                )}
              </TBody>
            </DataTable>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
