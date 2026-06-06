import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateFeedback } from "../../actions";
import { FeedbackForm } from "../../FeedbackForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function EditFeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.feedback.edit);
  if (denied) return denied;
  const { id } = await params;
  const feedback = await db.customerFeedback.findUnique({ where: { id } });

  if (!feedback) notFound();

  return (
    <AdminShell title={t("admin.feedback.edit")}>
      <FeedbackForm
        action={updateFeedback.bind(null, feedback.id)}
        feedback={{
          id: feedback.id,
          customerName: feedback.customerName,
          customerRole: feedback.customerRole,
          avatarUrl: feedback.avatarUrl,
          quote: feedback.quote,
          rating: feedback.rating,
          highlight: feedback.highlight,
          displayOrder: feedback.displayOrder,
          isFeatured: feedback.isFeatured,
          isActive: feedback.isActive,
        }}
      />
    </AdminShell>
  );
}
