import { Activity, KeyRound, Layers3, ScrollText, ShieldCheck, Users } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, TBody, Td, THead, Th, Tr } from "@/components/admin/DataTable";
import { Pagination } from "@/components/admin/Pagination";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { ForbiddenError, RBAC_ACCESS, requirePermission } from "@/lib/rbac";

const ROLE_PAGE_SIZE = 5;
const AUDIT_PAGE_SIZE = 5;

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildSummaryHref(
  pageKey: "auditPage" | "rolePage",
  page: number,
  current: URLSearchParams,
) {
  const params = new URLSearchParams(current);
  params.set(pageKey, String(page));
  return `/admin/rbac?${params.toString()}`;
}

export default async function RbacDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  try {
    await requirePermission(RBAC_ACCESS.dashboardView);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return (
        <AdminShell title={t("admin.rbac.title")}>
          <div className="card grid max-w-2xl gap-4 p-6">
            <p className="text-lg font-black">Akses ditolak</p>
            <p className="subtle text-sm font-semibold">
              Akun ini belum punya hak akses{" "}
              <code className="rounded bg-[var(--surface)] px-1.5 py-0.5">
                {RBAC_ACCESS.dashboardView}
              </code>
              .
            </p>
            <div>
              <Button href="/admin/dashboard" variant="secondary">
                Kembali ke dashboard
              </Button>
            </div>
          </div>
        </AdminShell>
      );
    }

    throw error;
  }
  const params = await searchParams;
  const rolePage = Math.max(Number(getValue(params.rolePage) || "1") || 1, 1);
  const auditPage = Math.max(Number(getValue(params.auditPage) || "1") || 1, 1);
  const currentParams = new URLSearchParams();
  if (rolePage > 1) currentParams.set("rolePage", String(rolePage));
  if (auditPage > 1) currentParams.set("auditPage", String(auditPage));

  const [roleCount, permissionCount, moduleCount, adminUserCount, auditLogCount, roles, logs] =
    await Promise.all([
      db.role.count(),
      db.permission.count(),
      db.module.count(),
      db.adminUser.count({ where: { isActive: true } }),
      db.auditLog.count(),
      db.role.findMany({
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
        skip: (rolePage - 1) * ROLE_PAGE_SIZE,
        take: ROLE_PAGE_SIZE,
      }),
      db.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        skip: (auditPage - 1) * AUDIT_PAGE_SIZE,
        take: AUDIT_PAGE_SIZE,
      }),
    ]);

  const metrics = [
    {
      label: t("admin.rbac.dashboard.metric.roles"),
      value: roleCount,
      href: "/admin/rbac/roles",
      icon: ShieldCheck,
    },
    {
      label: t("admin.rbac.dashboard.metric.permissions"),
      value: permissionCount,
      href: "/admin/rbac/permissions",
      icon: KeyRound,
    },
    {
      label: t("admin.rbac.dashboard.metric.modules"),
      value: moduleCount,
      href: "/admin/rbac/modules",
      icon: Layers3,
    },
    {
      label: t("admin.rbac.dashboard.metric.adminUsers"),
      value: adminUserCount,
      href: "/admin/rbac/user-assignments",
      icon: Users,
    },
    {
      label: t("admin.rbac.dashboard.metric.auditLogs"),
      value: auditLogCount,
      href: "/admin/rbac/audit-logs",
      icon: ScrollText,
    },
  ];

  return (
    <AdminShell title={t("admin.rbac.title")}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {metrics.map(({ label, value, href, icon: Icon }) => (
            <a
              className="card grid gap-3 p-5 transition hover:-translate-y-0.5"
              href={href}
              key={label}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
                <Icon className="h-5 w-5" />
              </span>
              <span className="subtle text-sm font-black">{label}</span>
              <strong className="text-3xl leading-none">{value}</strong>
            </a>
          ))}
        </section>

        <section className="grid gap-8">
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">
                  {t("admin.rbac.dashboard.roleCoverage.title")}
                </h2>
                <p className="subtle mt-1 text-sm">
                  {t("admin.rbac.dashboard.roleCoverage.description")}
                </p>
              </div>
              <Button href="/admin/rbac/roles" size="sm" variant="secondary">
                {t("admin.rbac.dashboard.roleCoverage.manage")}
              </Button>
            </div>
            <DataTable>
              <THead>
                <Tr className="hover:bg-transparent">
                  <Th>{t("admin.rbac.nav.roles")}</Th>
                  <Th>{t("admin.rbac.nav.modules")}</Th>
                  <Th>{t("admin.rbac.common.override")}</Th>
                  <Th>{t("admin.rbac.common.user")}</Th>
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
                        {role.description ? (
                          <p className="subtle mt-1">{role.description}</p>
                        ) : null}
                      </Td>
                      <Td label={t("admin.rbac.nav.modules")}>{role._count.modules}</Td>
                      <Td label={t("admin.rbac.common.override")}>{role._count.permissions}</Td>
                      <Td label={t("admin.rbac.common.user")}>{role._count.users}</Td>
                    </Tr>
                  ))
                ) : (
                  <Tr>
                    <Td colSpan={4}>{t("admin.rbac.dashboard.emptyRoles")}</Td>
                  </Tr>
                )}
              </TBody>
            </DataTable>
            <Pagination
              currentPage={rolePage}
              getHref={(page) => buildSummaryHref("rolePage", page, currentParams)}
              pageSize={ROLE_PAGE_SIZE}
              totalItems={roleCount}
            />
          </div>

          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">{t("admin.rbac.dashboard.audit.title")}</h2>
                <p className="subtle mt-1 text-sm">{t("admin.rbac.dashboard.audit.description")}</p>
              </div>
              <Button href="/admin/rbac/audit-logs" size="sm" variant="secondary">
                {t("admin.rbac.dashboard.audit.viewLogs")}
              </Button>
            </div>
            <DataTable tableClassName="min-w-[820px]">
              <THead>
                <Tr className="hover:bg-transparent">
                  <Th>{t("admin.rbac.common.action")}</Th>
                  <Th>{t("admin.rbac.common.target")}</Th>
                  <Th>{t("admin.rbac.common.actor")}</Th>
                  <Th>{t("admin.rbac.common.time")}</Th>
                </Tr>
              </THead>
              <TBody>
                {logs.length ? (
                  logs.map((log) => (
                    <Tr key={log.id}>
                      <Td label={t("admin.rbac.common.action")}>
                        <StatusBadge variant="accent">
                          <Activity className="h-3 w-3" />
                          {log.action}
                        </StatusBadge>
                      </Td>
                      <Td label={t("admin.rbac.common.target")}>
                        <p className="font-semibold">{log.targetType}</p>
                        {log.targetId ? (
                          <code className="mt-1 inline-block rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs">
                            {log.targetId}
                          </code>
                        ) : null}
                      </Td>
                      <Td label={t("admin.rbac.common.actor")}>
                        {log.actorEmail || t("admin.rbac.common.system")}
                      </Td>
                      <Td label={t("admin.rbac.common.time")}>{formatDate(log.createdAt)}</Td>
                    </Tr>
                  ))
                ) : (
                  <Tr>
                    <Td colSpan={4}>{t("admin.rbac.dashboard.emptyLogs")}</Td>
                  </Tr>
                )}
              </TBody>
            </DataTable>
            <Pagination
              currentPage={auditPage}
              getHref={(page) => buildSummaryHref("auditPage", page, currentParams)}
              pageSize={AUDIT_PAGE_SIZE}
              totalItems={auditLogCount}
            />
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
