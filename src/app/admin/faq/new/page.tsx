import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { t } from "@/lib/i18n";
import { createFaq } from "../actions";
import { FaqForm } from "../FaqForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function NewFaqPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.faq.create);
  if (denied) return denied;

  return (
    <AdminShell title={t("admin.faq.add")}>
      <FaqForm action={createFaq} />
    </AdminShell>
  );
}
