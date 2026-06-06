import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { EventEditorFields } from "@/components/admin/EventEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateEvent } from "../../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.event.edit);
  if (denied) return denied;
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
