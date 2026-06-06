import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ListOrdered, Pencil, Star } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { RatingStars } from "@/components/ui/RatingStars";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deleteFeedback, toggleFeedbackActive, toggleFeedbackFeatured } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function FeedbackDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.feedback.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/feedback",
    requestHeaders.get("referer"),
  );
  const feedback = await db.customerFeedback.findUnique({ where: { id } });

  if (!feedback) notFound();

  return (
    <AdminShell title={t("admin.feedback.detail")}>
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
              <h1 className="text-xl font-black">{feedback.customerName}</h1>
              <p className="subtle mt-1 text-sm">{t("admin.feedback.publicWidget")}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge variant={feedback.isActive ? "success" : "neutral"}>
              {feedback.isActive ? t("admin.feedback.active") : t("admin.feedback.hiddenStatus")}
            </StatusBadge>
            {feedback.isFeatured ? (
              <StatusBadge variant="accent">{t("admin.feedback.featured")}</StatusBadge>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="card p-6">
            <div className="flex items-start gap-4">
              <FeedbackAvatar avatarUrl={feedback.avatarUrl} customerName={feedback.customerName} />
              <div className="min-w-0">
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                  {t("admin.feedback.customer")}
                </p>
                <h2 className="mt-2 text-2xl leading-tight font-black">{feedback.customerName}</h2>
                {feedback.customerRole ? (
                  <p className="subtle mt-1 text-sm font-bold">{feedback.customerRole}</p>
                ) : null}
              </div>
            </div>

            <div className="border-line mt-5 border-t pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">
                  {t("admin.feedback.quote")}
                </p>
                <RatingStars rating={feedback.rating} />
              </div>
              <p className="mt-3 leading-7 whitespace-pre-line">{feedback.quote}</p>
              {feedback.highlight ? (
                <StatusBadge className="mt-5" variant="accent">
                  {feedback.highlight}
                </StatusBadge>
              ) : null}
            </div>
          </div>

          <div className="grid content-start gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                {t("admin.feedback.settings")}
              </h2>
              <div className="mt-4 grid gap-3 text-sm">
                <InfoRow icon={<Star className="h-4 w-4" />} label={t("admin.feedback.rating")}>
                  {feedback.rating} / 5
                </InfoRow>
                <InfoRow
                  icon={<ListOrdered className="h-4 w-4" />}
                  label={t("admin.feedback.order")}
                >
                  {feedback.displayOrder}
                </InfoRow>
                <InfoRow
                  icon={<CalendarDays className="h-4 w-4" />}
                  label={t("admin.feedback.updated")}
                >
                  {formatDate(feedback.updatedAt)}
                </InfoRow>
              </div>
            </div>

            <div className="card grid gap-2 p-6">
              <Button
                fullWidth
                href={`/admin/feedback/${feedback.id}/edit`}
                prefix={<Pencil className="h-4 w-4" />}
                variant="primary"
              >
                {t("admin.feedback.edit")}
              </Button>
              <form action={toggleFeedbackActive.bind(null, feedback.id, feedback.isActive)}>
                <Button fullWidth type="submit" variant="secondary">
                  {feedback.isActive ? t("admin.feedback.hide") : t("admin.feedback.enable")}
                </Button>
              </form>
              <form action={toggleFeedbackFeatured.bind(null, feedback.id, feedback.isFeatured)}>
                <Button fullWidth type="submit" variant="secondary">
                  {feedback.isFeatured
                    ? t("admin.feedback.unmarkFeatured")
                    : t("admin.feedback.markFeatured")}
                </Button>
              </form>
              <form action={deleteFeedback.bind(null, feedback.id)}>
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

function FeedbackAvatar({
  avatarUrl,
  customerName,
}: {
  avatarUrl: string | null;
  customerName: string;
}) {
  const initial = customerName.trim().charAt(0).toUpperCase() || "S";

  if (avatarUrl) {
    return (
      <span className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--line)] bg-[var(--surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={customerName} className="h-full w-full object-cover" src={avatarUrl} />
      </span>
    );
  }

  return (
    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--accent)_16%,var(--card))] text-xl font-black text-[var(--accent)]">
      {initial}
    </span>
  );
}

function InfoRow({
  children,
  icon,
  label,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] px-3 py-2">
      <span className="flex items-center gap-2 font-bold text-[var(--muted)]">
        {icon}
        {label}
      </span>
      <span className="font-black">{children}</span>
    </div>
  );
}
