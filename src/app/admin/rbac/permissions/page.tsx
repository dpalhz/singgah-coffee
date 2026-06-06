import type { Prisma } from "@prisma/client";
import { Plus, Search } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, TBody, Td, THead, Th, Tr } from "@/components/admin/DataTable";
import { Pagination } from "@/components/admin/Pagination";
import { RowActions } from "@/components/admin/RowActions";
import { RbacCreateModal } from "@/components/admin/rbac/RbacCreateModal";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { createPermission, deletePermission, updatePermission } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildPageHref(page: number, filters: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  params.set("page", String(page));
  return `/admin/rbac/permissions?${params.toString()}`;
}

export default async function PermissionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(RBAC_ACCESS.permissionList);
  if (denied) return denied;
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const moduleId = getValue(params.moduleId) || "";
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);
  const where: Prisma.PermissionWhereInput = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { accessKey: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(moduleId ? { modules: { some: { moduleId } } } : {}),
  };

  const [modules, totalItems, permissions] = await Promise.all([
    db.module.findMany({
      include: { _count: { select: { permissions: true } } },
      orderBy: { name: "asc" },
    }),
    db.permission.count({ where }),
    db.permission.findMany({
      where,
      include: {
        modules: { include: { module: true }, orderBy: { module: { name: "asc" } } },
      },
      orderBy: { accessKey: "asc" },
      skip: (currentPage - 1) * ADMIN_PAGE_SIZE.rbacPermissions,
      take: ADMIN_PAGE_SIZE.rbacPermissions,
    }),
  ]);

  return (
    <AdminShell title={t("admin.rbac.permissions.title")}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <section className="grid gap-4">
          <div className="card grid gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{t("admin.rbac.permissions.listTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.permissions.listDescription")}</p>
              </div>
              <RbacCreateModal
                description={t("admin.rbac.permissions.createDescription")}
                title={t("admin.rbac.permissions.createTitle")}
                triggerLabel={t("admin.rbac.permissions.createTrigger")}
                triggerPrefix={<Plus className="h-4 w-4" />}
              >
                <form action={createPermission} className="grid gap-4">
                  <Field htmlFor="permission-name" label={t("admin.rbac.common.name")} required>
                    <Input
                      id="permission-name"
                      name="name"
                      placeholder={t("admin.rbac.permissions.namePlaceholder")}
                      required
                    />
                  </Field>
                  <Field
                    description={t("admin.rbac.permissions.keyHint")}
                    htmlFor="access-key"
                    label={t("admin.rbac.common.accessKey")}
                    required
                  >
                    <Input
                      id="access-key"
                      name="accessKey"
                      placeholder={t("admin.rbac.permissions.keyPlaceholder")}
                      required
                    />
                  </Field>
                  <Field
                    htmlFor="permission-description"
                    label={t("admin.rbac.common.description")}
                  >
                    <Textarea
                      id="permission-description"
                      name="description"
                      placeholder={t("admin.rbac.permissions.descriptionPlaceholder")}
                    />
                  </Field>
                  <Field htmlFor="permission-module-id" label={t("admin.rbac.permissions.module")}>
                    <Select id="permission-module-id" name="moduleIds">
                      <option value="">{t("admin.rbac.common.noModule")}</option>
                      {modules.map((module) => (
                        <option key={module.id} value={module.id}>
                          {module.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Button type="submit" variant="primary">
                    {t("admin.rbac.permissions.save")}
                  </Button>
                </form>
              </RbacCreateModal>
            </div>

            <form className="grid gap-3 md:grid-cols-[1fr_16rem_auto]">
              <Input
                defaultValue={q}
                name="q"
                placeholder={t("admin.rbac.permissions.searchPlaceholder")}
                prefix={<Search className="h-4 w-4" />}
              />
              <Select defaultValue={moduleId} name="moduleId">
                <option value="">{t("admin.rbac.common.allModules")}</option>
                {modules.map((module) => (
                  <option key={module.id} value={module.id}>
                    {module.name}
                  </option>
                ))}
              </Select>
              <Button type="submit" variant="secondary">
                {t("admin.rbac.common.filter")}
              </Button>
            </form>
          </div>

          <DataTable tableClassName="min-w-[1040px]">
            <THead>
              <Tr className="hover:bg-transparent">
                <Th>{t("admin.rbac.common.name")}</Th>
                <Th>{t("admin.rbac.common.accessKey")}</Th>
                <Th>{t("admin.rbac.common.description")}</Th>
                <Th>{t("admin.rbac.permissions.module")}</Th>
                <Th>{t("admin.rbac.common.updatedAt")}</Th>
                <Th className="w-24">{t("admin.rbac.common.save")}</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {permissions.length ? (
                permissions.map((permission) => {
                  const formId = `permission-${permission.id}`;
                  const selectedModuleId = permission.modules[0]?.moduleId || "";

                  return (
                    <Tr key={permission.id}>
                      <Td label={t("admin.rbac.common.name")}>
                        <form action={updatePermission.bind(null, permission.id)} id={formId} />
                        <Input defaultValue={permission.name} form={formId} name="name" required />
                        <p className="subtle mt-2 text-xs">
                          {formatText("admin.rbac.permissions.idLabel", { id: permission.id })}
                        </p>
                      </Td>
                      <Td label={t("admin.rbac.common.accessKey")}>
                        <Input
                          defaultValue={permission.accessKey}
                          form={formId}
                          name="accessKey"
                          required
                        />
                      </Td>
                      <Td label={t("admin.rbac.common.description")}>
                        <Textarea
                          defaultValue={permission.description || ""}
                          form={formId}
                          name="description"
                        />
                      </Td>
                      <Td label={t("admin.rbac.permissions.module")}>
                        <Select
                          className="min-w-52"
                          defaultValue={selectedModuleId}
                          form={formId}
                          name="moduleIds"
                        >
                          <option value="">{t("admin.rbac.common.noModule")}</option>
                          {modules.map((module) => (
                            <option key={module.id} value={module.id}>
                              {module.name}
                            </option>
                          ))}
                        </Select>
                      </Td>
                      <Td label={t("admin.rbac.common.updatedAt")}>
                        {formatDate(permission.updatedAt)}
                      </Td>
                      <Td label={t("admin.rbac.common.save")}>
                        <Button form={formId} size="sm" type="submit" variant="primary">
                          {t("admin.rbac.common.save")}
                        </Button>
                      </Td>
                      <Td label={t("admin.rbac.common.action")}>
                        <RowActions
                          actions={[
                            {
                              label: t("admin.rbac.common.delete"),
                              action: deletePermission.bind(null, permission.id),
                              variant: "danger",
                            },
                          ]}
                        />
                      </Td>
                    </Tr>
                  );
                })
              ) : (
                <Tr>
                  <Td colSpan={7}>{t("admin.rbac.permissions.empty")}</Td>
                </Tr>
              )}
            </TBody>
          </DataTable>
          <Pagination
            currentPage={currentPage}
            getHref={(page) => buildPageHref(page, { q, moduleId })}
            pageSize={ADMIN_PAGE_SIZE.rbacPermissions}
            totalItems={totalItems}
          />
        </section>
      </div>
    </AdminShell>
  );
}
