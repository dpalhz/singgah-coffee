import { AdminShell } from "@/components/admin/AdminShell";
import { EventEditorFields } from "@/components/admin/EventEditorFields";
import { t } from "@/lib/i18n";
import { createEvent } from "../actions";

export default function Page() {
  return (
    <AdminShell title={t("admin.events.new")}>
      <form action={createEvent} className="grid gap-6">
        <EventEditorFields />
      </form>
    </AdminShell>
  );
}
