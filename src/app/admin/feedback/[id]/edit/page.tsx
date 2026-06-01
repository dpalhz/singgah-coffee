import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateFeedback } from "../../actions";
import { FeedbackForm } from "../../FeedbackForm";

export default async function EditFeedbackPage({ params }: { params: Promise<{ id: string }> }) {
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
