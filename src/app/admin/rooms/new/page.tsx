import { AdminShell } from "@/components/admin/AdminShell";
import { RoomForm } from "../RoomForm";

export default function NewRoomPage() {
  return (
    <AdminShell title="Tambah Ruangan">
      <RoomForm />
    </AdminShell>
  );
}
