import type { Prisma } from "@prisma/client";
import { Plus, Search } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, TBody, Td, THead, Th, Tr } from "@/components/admin/DataTable";
import { Pagination } from "@/components/admin/Pagination";
import { RowActions } from "@/components/admin/RowActions";
import { RbacCreateModal } from "@/components/admin/rbac/RbacCreateModal";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { createRole, deleteRole } from "../actions";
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
  return `/admin/rbac/roles?${params.toString()}`;
}

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(RBAC_ACCESS.roleList);
  if (denied) return denied;
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);
  const where: Prisma.RoleWhereInput | undefined = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      }
    : undefined;

  const [totalItems, roles] = await Promise.all([
    db.role.count({ where }),
    db.role.findMany({
      where,
      include: {
        _count: {
          select: {
            modules: true,
            permissions: true,
            users: true,
          },
        },
      },
      orderBy: { name: "asc" },
      skip: (currentPage - 1) * ADMIN_PAGE_SIZE.rbacRoles,
      take: ADMIN_PAGE_SIZE.rbacRoles,
    }),
  ]);

  return (
    <AdminShell title={t("admin.rbac.roles.title")}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <section className="grid gap-4">
          <div className="card grid gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{t("admin.rbac.roles.listTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.roles.listDescription")}</p>
              </div>
              <RbacCreateModal
                description={t("admin.rbac.roles.createDescription")}
                title={t("admin.rbac.roles.createTitle")}
                triggerLabel={t("admin.rbac.roles.createTrigger")}
                triggerPrefix={<Plus className="h-4 w-4" />}
              >
                <form action={createRole} className="grid gap-4">
                  <Field htmlFor="name" label={t("admin.rbac.roles.name")} required>
                    <Input
                      id="name"
                      name="name"
                      placeholder={t("admin.rbac.roles.namePlaceholder")}
                      required
                    />
                  </Field>
                  <Field htmlFor="description" label={t("admin.rbac.common.description")}>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder={t("admin.rbac.roles.descriptionPlaceholder")}
                    />
                  </Field>
                  <Button type="submit" variant="primary">
                    {t("admin.rbac.roles.save")}
                  </Button>
                </form>
              </RbacCreateModal>
            </div>

            <form className="grid gap-3 md:grid-cols-[1fr_auto]">
              <Input
                defaultValue={q}
                name="q"
                placeholder={t("admin.rbac.roles.searchPlaceholder")}
                prefix={<Search className="h-4 w-4" />}
              />
              <Button type="submit" variant="secondary">
                {t("admin.rbac.common.search")}
              </Button>
            </form>
          </div>

          <DataTable>
            <THead>
              <Tr className="hover:bg-transparent">
                <Th>{t("admin.rbac.nav.roles")}</Th>
                <Th>{t("admin.rbac.nav.modules")}</Th>
                <Th>{t("admin.rbac.common.override")}</Th>
                <Th>{t("admin.rbac.common.user")}</Th>
                <Th>{t("admin.rbac.common.updatedAt")}</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {roles.length ? (
                roles.map((role) => (
                  <Tr key={role.id}>
                    <Td label={t("admin.rbac.nav.roles")}>
                      <a
                        className="font-black hover:underline"
                        href={`/admin/rbac/roles/${role.id}`}
                      >
                        {role.name}
                      </a>
                      {role.description ? <p className="subtle mt-1">{role.description}</p> : null}
                    </Td>
                    <Td label={t("admin.rbac.nav.modules")}>{role._count.modules}</Td>
                    <Td label={t("admin.rbac.common.override")}>{role._count.permissions}</Td>
                    <Td label={t("admin.rbac.common.user")}>{role._count.users}</Td>
                    <Td label={t("admin.rbac.common.updatedAt")}>{formatDate(role.updatedAt)}</Td>
                    <Td label={t("admin.rbac.common.action")}>
                      <RowActions
                        actions={[
                          {
                            label: t("admin.rbac.common.detail"),
                            href: `/admin/rbac/roles/${role.id}`,
                          },
                          {
                            label: t("admin.rbac.common.delete"),
                            action: deleteRole.bind(null, role.id),
                            variant: "danger",
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={6}>{t("admin.rbac.roles.empty")}</Td>
                </Tr>
              )}
            </TBody>
          </DataTable>
          <Pagination
            currentPage={currentPage}
            getHref={(page) => buildPageHref(page, { q })}
            pageSize={ADMIN_PAGE_SIZE.rbacRoles}
            totalItems={totalItems}
          />
        </section>
      </div>
    </AdminShell>
  );
}
