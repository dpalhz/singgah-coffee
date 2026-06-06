import type { Prisma } from "@prisma/client";
import { Search, ScrollText } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, TBody, Td, THead, Th, Tr } from "@/components/admin/DataTable";
import { Pagination } from "@/components/admin/Pagination";
import { RbacSectionNav } from "@/components/admin/rbac/RbacSectionNav";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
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
  return `/admin/rbac/audit-logs?${params.toString()}`;
}

function formatJson(value: unknown) {
  if (value === null || value === undefined) return "";
  return JSON.stringify(value, null, 2);
}

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(RBAC_ACCESS.auditLogList);
  if (denied) return denied;
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const targetType = getValue(params.targetType) || "";
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);
  const where: Prisma.AuditLogWhereInput = {
    ...(targetType ? { targetType } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q, mode: "insensitive" } },
            { actorEmail: { contains: q, mode: "insensitive" } },
            { targetType: { contains: q, mode: "insensitive" } },
            { targetId: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [targetTypes, totalItems, logs] = await Promise.all([
    db.auditLog.findMany({
      distinct: ["targetType"],
      orderBy: { targetType: "asc" },
      select: { targetType: true },
    }),
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * ADMIN_PAGE_SIZE.rbacAuditLogs,
      take: ADMIN_PAGE_SIZE.rbacAuditLogs,
    }),
  ]);

  return (
    <AdminShell title={t("admin.rbac.audit.title")}>
      <div className="grid gap-6">
        <RbacSectionNav />

        <section className="card grid gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface)]">
              <ScrollText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-black">{t("admin.rbac.audit.historyTitle")}</h2>
              <p className="subtle text-sm">{t("admin.rbac.audit.historyDescription")}</p>
            </div>
          </div>
          <form className="grid gap-3 md:grid-cols-[1fr_16rem_auto]">
            <Input
              defaultValue={q}
              name="q"
              placeholder={t("admin.rbac.audit.searchPlaceholder")}
              prefix={<Search className="h-4 w-4" />}
            />
            <Select defaultValue={targetType} name="targetType">
              <option value="">{t("admin.rbac.common.allTargets")}</option>
              {targetTypes.map((item) => (
                <option key={item.targetType} value={item.targetType}>
                  {item.targetType}
                </option>
              ))}
            </Select>
            <Button type="submit" variant="secondary">
              {t("admin.rbac.common.filter")}
            </Button>
          </form>
        </section>

        <DataTable tableClassName="min-w-[1060px]">
          <THead>
            <Tr className="hover:bg-transparent">
              <Th>{t("admin.rbac.common.time")}</Th>
              <Th>{t("admin.rbac.common.actor")}</Th>
              <Th>{t("admin.rbac.common.action")}</Th>
              <Th>{t("admin.rbac.common.target")}</Th>
              <Th>{t("admin.rbac.common.previous")}</Th>
              <Th>{t("admin.rbac.common.newValue")}</Th>
            </Tr>
          </THead>
          <TBody>
            {logs.length ? (
              logs.map((log) => (
                <Tr key={log.id}>
                  <Td label={t("admin.rbac.common.time")}>{formatDate(log.createdAt)}</Td>
                  <Td label={t("admin.rbac.common.actor")}>
                    {log.actorEmail || t("admin.rbac.common.system")}
                  </Td>
                  <Td label={t("admin.rbac.common.action")}>
                    <StatusBadge variant="accent">{log.action}</StatusBadge>
                  </Td>
                  <Td label={t("admin.rbac.common.target")}>
                    <p className="font-black">{log.targetType}</p>
                    {log.targetId ? (
                      <code className="mt-1 inline-block max-w-44 rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs break-all">
                        {log.targetId}
                      </code>
                    ) : null}
                  </Td>
                  <Td label={t("admin.rbac.common.previous")}>
                    {log.previousValue ? (
                      <details className="max-w-72">
                        <summary className="cursor-pointer text-sm font-black">
                          {t("admin.rbac.common.viewJson")}
                        </summary>
                        <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-[var(--surface)] p-3 text-xs">
                          {formatJson(log.previousValue)}
                        </pre>
                      </details>
                    ) : (
                      t("admin.rbac.common.none")
                    )}
                  </Td>
                  <Td label={t("admin.rbac.common.newValue")}>
                    {log.newValue ? (
                      <details className="max-w-72">
                        <summary className="cursor-pointer text-sm font-black">
                          {t("admin.rbac.common.viewJson")}
                        </summary>
                        <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-[var(--surface)] p-3 text-xs">
                          {formatJson(log.newValue)}
                        </pre>
                      </details>
                    ) : (
                      t("admin.rbac.common.none")
                    )}
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={6}>{t("admin.rbac.audit.empty")}</Td>
              </Tr>
            )}
          </TBody>
        </DataTable>
        <Pagination
          currentPage={currentPage}
          getHref={(page) => buildPageHref(page, { q, targetType })}
          pageSize={ADMIN_PAGE_SIZE.rbacAuditLogs}
          totalItems={totalItems}
        />
      </div>
    </AdminShell>
  );
}
