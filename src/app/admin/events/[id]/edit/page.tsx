import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { EventEditorFields } from "@/components/admin/EventEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateEvent } from "../../actions";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await db.event.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });

  if (!event) notFound();

  return (
    <AdminShell title={t("admin.events.edit")}>
      <form action={updateEvent.bind(null, event.id)} className="grid gap-6">
        <EventEditorFields event={event} />
      </form>
    </AdminShell>
  );
}
