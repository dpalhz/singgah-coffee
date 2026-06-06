import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { CircleHelp, EyeOff, ListOrdered, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { deleteFaq, toggleFaqActive } from "./actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function FaqAdminPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.faq.list);
  if (denied) return denied;
  const faqs = await db.faq.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  const totalFaqs = faqs.length;
  const activeFaqs = faqs.filter((faq) => faq.isActive).length;
  const inactiveFaqs = totalFaqs - activeFaqs;

  return (
    <AdminShell title={t("admin.faq.title")}>
      <Stagger className="grid gap-4 md:grid-cols-3">
        {[
          { label: t("admin.faq.total"), value: totalFaqs, icon: CircleHelp },
          { label: t("admin.faq.active"), value: activeFaqs, icon: CircleHelp },
          { label: t("admin.faq.hidden"), value: inactiveFaqs, icon: EyeOff },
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
              <h2 className="text-xl font-black">{t("admin.faq.listTitle")}</h2>
              <p className="subtle mt-2">{t("admin.faq.listDescription")}</p>
            </div>
            <Button href="/admin/faq/new" prefix={<Plus className="h-4 w-4" />} variant="primary">
              {t("admin.faq.add")}
            </Button>
          </div>
        </StaggerItem>

        <StaggerItem>
          <Table>
            <THead>
              <Tr className="hover:bg-transparent">
                <Th>{t("faq.eyebrow")}</Th>
                <Th>{t("admin.faq.order")}</Th>
                <Th>{t("admin.faq.status")}</Th>
                <Th>{t("admin.faq.updated")}</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {faqs.length ? (
                faqs.map((faq) => (
                  <ClickableRow href={`/admin/faq/${faq.id}`} key={faq.id}>
                    <Td label="FAQ">
                      <div className="min-w-72">
                        <b>{faq.question}</b>
                        <p className="subtle mt-1 line-clamp-2 max-w-2xl text-xs leading-5">
                          {faq.answer}
                        </p>
                      </div>
                    </Td>
                    <Td label="Urutan">
                      <div className="flex items-center gap-1.5">
                        <ListOrdered className="h-3.5 w-3.5 text-[var(--muted)]" />
                        <span className="font-bold">{faq.displayOrder}</span>
                      </div>
                    </Td>
                    <Td label="Status">
                      <StatusBadge variant={faq.isActive ? "success" : "neutral"}>
                        {faq.isActive ? t("admin.faq.active") : t("admin.faq.hiddenStatus")}
                      </StatusBadge>
                    </Td>
                    <Td label="Update">
                      <span className="font-bold">{formatDate(faq.updatedAt)}</span>
                    </Td>
                    <Td label="Aksi">
                      <RowActions
                        actions={[
                          { label: t("common.detail"), href: `/admin/faq/${faq.id}` },
                          { label: t("common.edit"), href: `/admin/faq/${faq.id}/edit` },
                          {
                            label: faq.isActive ? t("admin.faq.hide") : t("admin.faq.enable"),
                            action: toggleFaqActive.bind(null, faq.id, faq.isActive),
                          },
                          {
                            label: t("common.delete"),
                            action: deleteFaq.bind(null, faq.id),
                            variant: "danger",
                          },
                        ]}
                      />
                    </Td>
                  </ClickableRow>
                ))
              ) : (
                <Tr>
                  <Td colSpan={5}>{t("admin.faq.empty")}</Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
