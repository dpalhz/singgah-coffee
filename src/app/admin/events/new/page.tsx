import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { EventEditorFields } from "@/components/admin/EventEditorFields";
import { t } from "@/lib/i18n";
import { createEvent } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.event.create);
  if (denied) return denied;

  return (
    <AdminShell title={t("admin.events.new")}>
      <form action={createEvent} className="grid gap-6">
        <EventEditorFields />
      </form>
    </AdminShell>
  );
}
