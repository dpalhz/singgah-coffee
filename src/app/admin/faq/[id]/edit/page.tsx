import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateFaq } from "../../actions";
import { FaqForm } from "../../FaqForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.faq.edit);
  if (denied) return denied;
  const { id } = await params;
  const faq = await db.faq.findUnique({ where: { id } });

  if (!faq) notFound();

  return (
    <AdminShell title={t("admin.faq.edit")}>
      <FaqForm
        action={updateFaq.bind(null, faq.id)}
        faq={{
          id: faq.id,
          question: faq.question,
          answer: faq.answer,
          displayOrder: faq.displayOrder,
          isActive: faq.isActive,
        }}
      />
    </AdminShell>
  );
}
