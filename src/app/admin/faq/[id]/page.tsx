import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ListOrdered, Pencil } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deleteFaq, toggleFaqActive } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function FaqDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.faq.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/faq",
    requestHeaders.get("referer"),
  );
  const faq = await db.faq.findUnique({ where: { id } });

  if (!faq) notFound();

  return (
    <AdminShell title={t("admin.faq.detail")}>
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              href={backHref}
              prefix={<ArrowLeft className="h-4 w-4" />}
              size="sm"
              variant="ghost"
            >
              {t("common.back")}
            </Button>
            <div>
              <h1 className="text-xl font-black">{faq.question}</h1>
              <p className="subtle mt-1 text-sm">{t("admin.faq.publicPage")}</p>
            </div>
          </div>
          <StatusBadge variant={faq.isActive ? "success" : "neutral"}>
            {faq.isActive ? t("admin.faq.active") : t("admin.faq.hiddenStatus")}
          </StatusBadge>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="card p-6">
            <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
              {t("admin.faq.question")}
            </p>
            <h2 className="mt-3 text-2xl leading-tight font-black">{faq.question}</h2>
            <div className="border-line mt-5 border-t pt-5">
              <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                {t("admin.faq.answer")}
              </p>
              <p className="mt-3 leading-7 whitespace-pre-line">{faq.answer}</p>
            </div>
          </div>

          <div className="grid content-start gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                {t("admin.faq.settings")}
              </h2>
              <div className="mt-4 grid gap-3 text-sm">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2">
                  <span className="flex items-center gap-2 font-bold">
                    <ListOrdered className="h-4 w-4 text-[var(--muted)]" />
                    {t("admin.faq.order")}
                  </span>
                  <span className="font-black">{faq.displayOrder}</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2">
                  <span className="flex items-center gap-2 font-bold">
                    <CalendarDays className="h-4 w-4 text-[var(--muted)]" />
                    {t("admin.faq.updated")}
                  </span>
                  <span className="font-black">{formatDate(faq.updatedAt)}</span>
                </div>
              </div>
            </div>

            <div className="card grid gap-2 p-6">
              <Button
                fullWidth
                href={`/admin/faq/${faq.id}/edit`}
                prefix={<Pencil className="h-4 w-4" />}
                variant="primary"
              >
                {t("admin.faq.edit")}
              </Button>
              <form action={toggleFaqActive.bind(null, faq.id, faq.isActive)}>
                <Button fullWidth type="submit" variant="secondary">
                  {faq.isActive ? t("admin.faq.hide") : t("admin.faq.enable")}
                </Button>
              </form>
              <form action={deleteFaq.bind(null, faq.id)}>
                <Button fullWidth type="submit" variant="danger">
                  {t("common.delete")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
