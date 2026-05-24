import { AdminShell } from "@/components/admin/AdminShell";
import { t } from "@/lib/i18n";
import { createFaq } from "../actions";
import { FaqForm } from "../FaqForm";

export default function NewFaqPage() {
  return (
    <AdminShell title={t("admin.faq.add")}>
      <FaqForm action={createFaq} />
    </AdminShell>
  );
}
