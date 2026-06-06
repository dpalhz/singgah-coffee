import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { LiveMusicEditorFields } from "@/components/admin/LiveMusicEditorFields";
import { t } from "@/lib/i18n";
import { createSchedule } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.liveMusic.create);
  if (denied) return denied;

  return (
    <AdminShell title={t("admin.music.add")}>
      <form action={createSchedule} className="grid gap-6">
        <LiveMusicEditorFields />
      </form>
    </AdminShell>
  );
}
