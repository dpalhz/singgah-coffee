import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { RoomForm } from "../RoomForm";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function NewRoomPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.room.create);
  if (denied) return denied;

  return (
    <AdminShell title="Tambah Ruangan">
      <RoomForm />
    </AdminShell>
  );
}
