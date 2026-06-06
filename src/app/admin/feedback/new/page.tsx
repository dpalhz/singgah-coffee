import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { t } from "@/lib/i18n";
import { createFeedback } from "../actions";
import { FeedbackForm } from "../FeedbackForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function NewFeedbackPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.feedback.create);
  if (denied) return denied;

  return (
    <AdminShell title={t("admin.feedback.add")}>
      <FeedbackForm action={createFeedback} />
    </AdminShell>
  );
}
