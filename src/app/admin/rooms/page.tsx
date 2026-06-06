import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { DoorOpen, ChevronLeft, ChevronRight, ImageIcon, Plus, Users } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { deleteRoom, toggleRoomAvailability } from "./actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function RoomsPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.room.list);
  if (denied) return denied;
  const rooms = await db.room.findMany({
    include: {
      images: { orderBy: { displayOrder: "asc" }, take: 1 },
      _count: { select: { reservations: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const totalRooms = rooms.length;
  const availableRooms = rooms.filter((r) => r.isAvailable).length;

  return (
    <AdminShell title="Manajemen Ruangan">
      <Stagger className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Total Ruangan", value: totalRooms, icon: DoorOpen },
          { label: "Tersedia", value: availableRooms, icon: DoorOpen },
          { label: "Tidak Tersedia", value: totalRooms - availableRooms, icon: DoorOpen },
        ].map(({ label, value, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Stagger className="mt-6 grid gap-6">
        <StaggerItem>
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-black">Daftar Ruangan</h2>
              <p className="subtle mt-2">
                Kelola ruangan, kapasitas, jam operasional, dan mode booking.
              </p>
            </div>
            <Button href="/admin/rooms/new" prefix={<Plus className="h-4 w-4" />} variant="primary">
              Tambah Ruangan
            </Button>
          </div>
        </StaggerItem>

        <StaggerItem>
          <Table>
            <THead>
              <Tr className="hover:bg-transparent">
                <Th>Ruangan</Th>
                <Th>Kapasitas</Th>
                <Th>Mode Booking</Th>
                <Th>Status</Th>
                <Th>Reservasi</Th>
                <Th className="w-12" />
              </Tr>
            </THead>
            <TBody>
              {rooms.length ? (
                rooms.map((room) => (
                  <ClickableRow href={`/admin/rooms/${room.id}`} key={room.id}>
                    <Td label="Ruangan">
                      <div className="flex min-w-64 gap-3">
                        <div className="border-line grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border bg-[color-mix(in_srgb,var(--surface)_72%,var(--card))]">
                          {room.imageUrl || room.images[0]?.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              alt=""
                              className="h-full w-full object-cover"
                              src={room.imageUrl || room.images[0]?.imageUrl}
                            />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-[var(--muted)]" />
                          )}
                        </div>
                        <div>
                          <b>{room.name}</b>
                          {room.description ? (
                            <p className="subtle mt-0.5 line-clamp-1 max-w-sm text-xs">
                              {room.description}
                            </p>
                          ) : null}
                          {room.minimumOrder ? (
                            <p className="subtle mt-1 text-xs">
                              Min. {formatPrice(room.minimumOrder.toString())}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </Td>
                    <Td label="Kapasitas">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[var(--muted)]" />
                        <span className="font-bold">{room.capacity || "-"}</span>
                      </div>
                    </Td>
                    <Td label="Mode Booking">
                      <div className="flex flex-wrap gap-1.5">
                        {room.allowShared ? (
                          <StatusBadge variant="info">Sharing</StatusBadge>
                        ) : null}
                        {room.allowPrivate ? (
                          <StatusBadge variant="accent">Private</StatusBadge>
                        ) : null}
                      </div>
                    </Td>
                    <Td label="Status">
                      <StatusBadge variant={room.isAvailable ? "success" : "danger"}>
                        {room.isAvailable ? "Tersedia" : "Tidak tersedia"}
                      </StatusBadge>
                    </Td>
                    <Td label="Reservasi">
                      <span className="font-bold">{room._count.reservations}</span>
                    </Td>
                    <Td label="Aksi">
                      <RowActions
                        actions={[
                          { label: "Detail", href: `/admin/rooms/${room.id}` },
                          { label: "Edit", href: `/admin/rooms/${room.id}/edit` },
                          {
                            label: room.isAvailable ? "Nonaktifkan" : "Aktifkan",
                            action: toggleRoomAvailability.bind(null, room.id, room.isAvailable),
                          },
                          {
                            label: "Hapus",
                            action: deleteRoom.bind(null, room.id),
                            variant: "danger",
                          },
                        ]}
                      />
                    </Td>
                  </ClickableRow>
                ))
              ) : (
                <Tr>
                  <Td colSpan={6}>Belum ada ruangan. Tambah ruangan pertama untuk mulai.</Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
