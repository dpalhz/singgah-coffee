import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { db } from "@/lib/db";
import { RoomForm } from "../../RoomForm";

export default async function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const room = await db.room.findUnique({
    where: { id },
    include: {
      operatingHours: { orderBy: { weekday: "asc" } },
    },
  });

  if (!room) notFound();

  return (
    <AdminShell title="Edit Ruangan">
      <RoomForm
        room={{
          id: room.id,
          name: room.name,
          slug: room.slug,
          description: room.description,
          capacity: room.capacity,
          facilities: room.facilities,
          minimumOrder: room.minimumOrder?.toString() || null,
          pricePerHour: room.pricePerHour?.toString() || null,
          allowShared: room.allowShared,
          allowPrivate: room.allowPrivate,
          imageUrl: room.imageUrl,
          operatingHours: room.operatingHours.map((h) => ({
            weekday: h.weekday,
            openTime: h.openTime,
            closeTime: h.closeTime,
          })),
        }}
      />
    </AdminShell>
  );
}
