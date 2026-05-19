import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { LiveMusicEditorFields } from "@/components/admin/LiveMusicEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateSchedule } from "../../actions";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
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
