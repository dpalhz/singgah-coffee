import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { EyeOff, ListOrdered, MessageSquareQuote, Plus, Star } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { RatingStars } from "@/components/ui/RatingStars";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deleteFeedback, toggleFeedbackActive, toggleFeedbackFeatured } from "./actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function FeedbackAdminPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.feedback.list);
  if (denied) return denied;
  const feedbacks = await db.customerFeedback.findMany({
    orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
  });

  const totalFeedbacks = feedbacks.length;
  const activeFeedbacks = feedbacks.filter((feedback) => feedback.isActive).length;
  const hiddenFeedbacks = totalFeedbacks - activeFeedbacks;
  const featuredFeedbacks = feedbacks.filter((feedback) => feedback.isFeatured).length;

  return (
    <AdminShell title={t("admin.feedback.title")}>
      <Stagger className="grid gap-4 md:grid-cols-4">
        {[
          { label: t("admin.feedback.total"), value: totalFeedbacks, icon: MessageSquareQuote },
          { label: t("admin.feedback.active"), value: activeFeedbacks, icon: MessageSquareQuote },
          { label: t("admin.feedback.hidden"), value: hiddenFeedbacks, icon: EyeOff },
          { label: t("admin.feedback.featured"), value: featuredFeedbacks, icon: Star },
        ].map(({ label, value, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Stagger className="mt-6 grid gap-6">
        <StaggerItem>
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-black">{t("admin.feedback.listTitle")}</h2>
              <p className="subtle mt-2">{t("admin.feedback.listDescription")}</p>
            </div>
            <Button
              href="/admin/feedback/new"
              prefix={<Plus className="h-4 w-4" />}
              variant="primary"
            >
              {t("admin.feedback.add")}
            </Button>
          </div>
        </StaggerItem>

        <StaggerItem>
          <Table tableClassName="min-w-[860px]">
            <THead>
              <Tr className="hover:bg-transparent">
                <Th>{t("admin.feedback.customer")}</Th>
                <Th>{t("admin.feedback.review")}</Th>
                <Th>{t("admin.feedback.rating")}</Th>
                <Th>{t("admin.feedback.order")}</Th>
                <Th>{t("admin.feedback.status")}</Th>
                <Th>{t("admin.feedback.updated")}</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {feedbacks.length ? (
                feedbacks.map((feedback) => (
                  <ClickableRow href={`/admin/feedback/${feedback.id}`} key={feedback.id}>
                    <Td label={t("admin.feedback.customer")}>
                      <div className="flex min-w-52 items-center gap-3">
                        <FeedbackAvatar
                          avatarUrl={feedback.avatarUrl}
                          customerName={feedback.customerName}
                        />
                        <div className="min-w-0">
                          <b className="block truncate">{feedback.customerName}</b>
                          {feedback.customerRole ? (
                            <p className="subtle mt-1 truncate text-xs">{feedback.customerRole}</p>
                          ) : null}
                        </div>
                      </div>
                    </Td>
                    <Td label={t("admin.feedback.review")}>
                      <p className="subtle line-clamp-2 max-w-md text-xs leading-5">
                        {feedback.quote}
                      </p>
                      {feedback.highlight ? (
                        <StatusBadge className="mt-2" variant="accent">
                          {feedback.highlight}
                        </StatusBadge>
                      ) : null}
                    </Td>
                    <Td label={t("admin.feedback.rating")}>
                      <RatingStars rating={feedback.rating} />
                    </Td>
                    <Td label={t("admin.feedback.order")}>
                      <div className="flex items-center gap-1.5">
                        <ListOrdered className="h-3.5 w-3.5 text-[var(--muted)]" />
                        <span className="font-bold">{feedback.displayOrder}</span>
                      </div>
                    </Td>
                    <Td label={t("admin.feedback.status")}>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge variant={feedback.isActive ? "success" : "neutral"}>
                          {feedback.isActive
                            ? t("admin.feedback.active")
                            : t("admin.feedback.hiddenStatus")}
                        </StatusBadge>
                        {feedback.isFeatured ? (
                          <StatusBadge variant="accent">{t("admin.feedback.featured")}</StatusBadge>
                        ) : null}
                      </div>
                    </Td>
                    <Td label={t("admin.feedback.updated")}>
                      <span className="font-bold">{formatDate(feedback.updatedAt)}</span>
                    </Td>
                    <Td label="Aksi">
                      <RowActions
                        actions={[
                          { label: t("common.detail"), href: `/admin/feedback/${feedback.id}` },
                          { label: t("common.edit"), href: `/admin/feedback/${feedback.id}/edit` },
                          {
                            label: feedback.isActive
                              ? t("admin.feedback.hide")
                              : t("admin.feedback.enable"),
                            action: toggleFeedbackActive.bind(null, feedback.id, feedback.isActive),
                          },
                          {
                            label: feedback.isFeatured
                              ? t("admin.feedback.unmarkFeatured")
                              : t("admin.feedback.markFeatured"),
                            action: toggleFeedbackFeatured.bind(
                              null,
                              feedback.id,
                              feedback.isFeatured,
                            ),
                          },
                          {
                            label: t("common.delete"),
                            action: deleteFeedback.bind(null, feedback.id),
                            variant: "danger",
                          },
                        ]}
                      />
                    </Td>
                  </ClickableRow>
                ))
              ) : (
                <Tr>
                  <Td colSpan={7}>{t("admin.feedback.empty")}</Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </StaggerItem>
      </Stagger>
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
      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[var(--line)] bg-[var(--surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={customerName} className="h-full w-full object-cover" src={avatarUrl} />
      </span>
    );
  }

  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--accent)_16%,var(--card))] text-sm font-black text-[var(--accent)]">
      {initial}
    </span>
  );
}
