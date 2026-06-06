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
import { createModule, deleteModule } from "../actions";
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
  return `/admin/rbac/modules?${params.toString()}`;
}

export default async function ModulesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(RBAC_ACCESS.moduleList);
  if (denied) return denied;
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);
  const where: Prisma.ModuleWhereInput | undefined = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { key: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      }
    : undefined;

  const [totalItems, modules] = await Promise.all([
    db.module.count({ where }),
    db.module.findMany({
      where,
      include: {
        _count: {
          select: {
            permissions: true,
            roles: true,
          },
        },
      },
      orderBy: { name: "asc" },
      skip: (currentPage - 1) * ADMIN_PAGE_SIZE.rbacModules,
      take: ADMIN_PAGE_SIZE.rbacModules,
    }),
  ]);

  return (
    <AdminShell title={t("admin.rbac.modules.title")}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <section className="grid gap-4">
          <div className="card grid gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{t("admin.rbac.modules.listTitle")}</h2>
                <p className="subtle text-sm">{t("admin.rbac.modules.listDescription")}</p>
              </div>
              <RbacCreateModal
                description={t("admin.rbac.modules.createDescription")}
                title={t("admin.rbac.modules.createTitle")}
                triggerLabel={t("admin.rbac.modules.createTrigger")}
                triggerPrefix={<Plus className="h-4 w-4" />}
              >
                <form action={createModule} className="grid gap-4">
                  <Field htmlFor="name" label={t("admin.rbac.modules.name")} required>
                    <Input
                      id="name"
                      name="name"
                      placeholder={t("admin.rbac.modules.namePlaceholder")}
                      required
                    />
                  </Field>
                  <Field
                    description={t("admin.rbac.modules.keyHint")}
                    htmlFor="key"
                    label={t("admin.rbac.modules.key")}
                  >
                    <Input
                      id="key"
                      name="key"
                      placeholder={t("admin.rbac.modules.keyPlaceholder")}
                    />
                  </Field>
                  <Field htmlFor="description" label={t("admin.rbac.common.description")}>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder={t("admin.rbac.modules.descriptionPlaceholder")}
                    />
                  </Field>
                  <Button type="submit" variant="primary">
                    {t("admin.rbac.modules.save")}
                  </Button>
                </form>
              </RbacCreateModal>
            </div>

            <form className="grid gap-3 md:grid-cols-[1fr_auto]">
              <Input
                defaultValue={q}
                name="q"
                placeholder={t("admin.rbac.modules.searchPlaceholder")}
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
                <Th>{t("admin.rbac.nav.modules")}</Th>
                <Th>{t("admin.rbac.modules.key")}</Th>
                <Th>{t("admin.rbac.nav.permissions")}</Th>
                <Th>{t("admin.rbac.nav.roles")}</Th>
                <Th>{t("admin.rbac.common.updatedAt")}</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {modules.length ? (
                modules.map((module) => (
                  <Tr key={module.id}>
                    <Td label={t("admin.rbac.nav.modules")}>
                      <a
                        className="font-black hover:underline"
                        href={`/admin/rbac/modules/${module.id}`}
                      >
                        {module.name}
                      </a>
                      {module.description ? (
                        <p className="subtle mt-1">{module.description}</p>
                      ) : null}
                    </Td>
                    <Td label={t("admin.rbac.modules.key")}>
                      <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs">
                        {module.key}
                      </code>
                    </Td>
                    <Td label={t("admin.rbac.nav.permissions")}>{module._count.permissions}</Td>
                    <Td label={t("admin.rbac.nav.roles")}>{module._count.roles}</Td>
                    <Td label={t("admin.rbac.common.updatedAt")}>{formatDate(module.updatedAt)}</Td>
                    <Td label={t("admin.rbac.common.action")}>
                      <RowActions
                        actions={[
                          {
                            label: t("admin.rbac.common.detail"),
                            href: `/admin/rbac/modules/${module.id}`,
                          },
                          {
                            label: t("admin.rbac.common.delete"),
                            action: deleteModule.bind(null, module.id),
                            variant: "danger",
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={6}>{t("admin.rbac.modules.empty")}</Td>
                </Tr>
              )}
            </TBody>
          </DataTable>
          <Pagination
            currentPage={currentPage}
            getHref={(page) => buildPageHref(page, { q })}
            pageSize={ADMIN_PAGE_SIZE.rbacModules}
            totalItems={totalItems}
          />
        </section>
      </div>
    </AdminShell>
  );
}
