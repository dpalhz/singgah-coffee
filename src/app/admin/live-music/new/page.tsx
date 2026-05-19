import { AdminShell } from "@/components/admin/AdminShell";
import { LiveMusicEditorFields } from "@/components/admin/LiveMusicEditorFields";
import { t } from "@/lib/i18n";
import { createSchedule } from "../actions";

export default function Page() {
  return (
    <AdminShell title={t("admin.music.add")}>
      <form action={createSchedule} className="grid gap-6">
        <LiveMusicEditorFields />
      </form>
    </AdminShell>
  );
}
