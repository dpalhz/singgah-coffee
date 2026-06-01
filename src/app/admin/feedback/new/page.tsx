import { AdminShell } from "@/components/admin/AdminShell";
import { t } from "@/lib/i18n";
import { createFeedback } from "../actions";
import { FeedbackForm } from "../FeedbackForm";

export default function NewFeedbackPage() {
  return (
    <AdminShell title={t("admin.feedback.add")}>
      <FeedbackForm action={createFeedback} />
    </AdminShell>
  );
}
