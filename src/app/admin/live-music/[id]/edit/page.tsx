import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { LiveMusicEditorFields } from "@/components/admin/LiveMusicEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateSchedule } from "../../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.liveMusic.edit);
  if (denied) return denied;
  const { id } = await params;
  const schedule = await db.liveMusicSchedule.findUnique({ where: { id } });

  if (!schedule) notFound();

  return (
    <AdminShell title={t("admin.music.edit")}>
      <form action={updateSchedule.bind(null, schedule.id)} className="grid gap-6">
        <LiveMusicEditorFields schedule={schedule} />
      </form>
    </AdminShell>
  );
}
