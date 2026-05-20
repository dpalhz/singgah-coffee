"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createRoom, updateRoom } from "./actions";

type OperatingHour = { weekday: number; openTime: string; closeTime: string };

const WEEKDAY_LABELS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const DEFAULT_HOURS: OperatingHour[] = [1, 2, 3, 4, 5, 6, 0].map((d) => ({
  weekday: d,
  openTime: "08:00",
  closeTime: "22:00",
}));

type RoomFormProps = {
  room?: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    capacity: number | null;
    facilities: string | null;
    minimumOrder: string | null;
    pricePerHour: string | null;
    allowShared: boolean;
    allowPrivate: boolean;
    imageUrl: string | null;
    operatingHours: OperatingHour[];
  };
};

export function RoomForm({ room }: RoomFormProps) {
  const router = useRouter();
  const isEditing = !!room;

  const [hours, setHours] = useState<OperatingHour[]>(
    room?.operatingHours.length ? room.operatingHours : DEFAULT_HOURS
  );

  const action = async (_prev: unknown, formData: FormData) => {
    // Inject operating hours into FormData
    formData.set("operatingHours", JSON.stringify(hours));
    if (isEditing) {
      await updateRoom(room.id, formData);
    } else {
      await createRoom(formData);
    }
    router.push("/admin/rooms");
  };

  const [, formAction, isPending] = useActionState(action, null);

  const updateHour = (idx: number, field: keyof OperatingHour, value: string | number) => {
    setHours((prev) => prev.map((h, i) => (i === idx ? { ...h, [field]: value } : h)));
  };

  const removeHour = (idx: number) => setHours((prev) => prev.filter((_, i) => i !== idx));

  const addHour = () => {
    const used = new Set(hours.map((h) => h.weekday));
    const next = [1, 2, 3, 4, 5, 6, 0].find((d) => !used.has(d));
    if (next !== undefined) {
      setHours((prev) => [...prev, { weekday: next, openTime: "08:00", closeTime: "22:00" }]);
    }
  };

  return (
    <form action={formAction} className="grid gap-6">
      {/* Back */}
      <div className="flex items-center gap-3">
        <Button
          href="/admin/rooms"
          prefix={<ArrowLeft className="h-4 w-4" />}
          size="sm"
          variant="ghost"
        >
          Kembali
        </Button>
        <h1 className="text-xl font-black">{isEditing ? "Edit Ruangan" : "Tambah Ruangan"}</h1>
      </div>

      {/* Basic info */}
      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] uppercase text-[var(--muted)]">
          Informasi Dasar
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="name">Nama Ruangan *</label>
            <input className="input" defaultValue={room?.name} id="name" name="name" required />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="slug">Slug (URL)</label>
            <input className="input" defaultValue={room?.slug} id="slug" name="slug" placeholder="auto-generated dari nama" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">Deskripsi</label>
            <textarea className="input min-h-24 resize-y" defaultValue={room?.description || ""} id="description" name="description" rows={3} />
          </div>
          <div>
            <label className="label" htmlFor="capacity">Kapasitas (orang)</label>
            <input className="input" defaultValue={room?.capacity || ""} id="capacity" min={1} name="capacity" type="number" />
          </div>
          <div>
            <label className="label" htmlFor="minimumOrder">Minimum Order (Rp)</label>
            <input className="input" defaultValue={room?.minimumOrder || ""} id="minimumOrder" name="minimumOrder" type="number" />
          </div>
          <div>
            <label className="label" htmlFor="pricePerHour">Harga per Jam (Rp)</label>
            <input className="input" defaultValue={room?.pricePerHour || ""} id="pricePerHour" name="pricePerHour" type="number" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="facilities">Fasilitas</label>
            <input className="input" defaultValue={room?.facilities || ""} id="facilities" name="facilities" placeholder="WiFi, Stop Kontak, AC, Proyektor..." />
          </div>
        </div>
      </div>

      {/* Booking mode */}
      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] uppercase text-[var(--muted)]">
          Mode Booking
        </h2>
        <div className="grid gap-3">
          <label className="flex items-center gap-3 text-sm">
            <input defaultChecked={room?.allowShared ?? true} name="allowShared" type="checkbox" value="true" />
            <span><b>Sharing</b> — Beberapa reservasi bisa berbagi ruangan (seat-based)</span>
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input defaultChecked={room?.allowPrivate ?? true} name="allowPrivate" type="checkbox" value="true" />
            <span><b>Private</b> — Ruangan dibooking eksklusif untuk 1 reservasi</span>
          </label>
        </div>
      </div>

      {/* Cover image */}
      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] uppercase text-[var(--muted)]">
          Gambar Cover
        </h2>
        {room?.imageUrl ? (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="cover" className="h-40 w-full rounded-xl object-cover" src={room.imageUrl} />
          </div>
        ) : null}
        <input accept="image/*" name="coverImage" type="file" />
        <p className="subtle text-xs">JPG/PNG, maks 5MB. Biarkan kosong untuk mempertahankan gambar saat ini.</p>
      </div>

      {/* Operating hours */}
      <div className="card grid gap-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black tracking-[0.12em] uppercase text-[var(--muted)]">
            Jam Operasional
          </h2>
          {hours.length < 7 ? (
            <button className="text-xs font-bold text-[var(--accent)]" onClick={addHour} type="button">
              <Plus className="mr-1 inline h-3 w-3" /> Tambah Hari
            </button>
          ) : null}
        </div>
        <div className="grid gap-2">
          {hours.map((h, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <select
                className="input w-28 text-sm"
                onChange={(e) => updateHour(idx, "weekday", Number(e.target.value))}
                value={h.weekday}
              >
                {WEEKDAY_LABELS.map((label, i) => (
                  <option key={i} value={i}>{label}</option>
                ))}
              </select>
              <input
                className="input w-24 text-sm"
                onChange={(e) => updateHour(idx, "openTime", e.target.value)}
                type="time"
                value={h.openTime}
              />
              <span className="text-sm text-[var(--muted)]">—</span>
              <input
                className="input w-24 text-sm"
                onChange={(e) => updateHour(idx, "closeTime", e.target.value)}
                type="time"
                value={h.closeTime}
              />
              <button className="p-1 text-red-500 hover:text-red-700" onClick={() => removeHour(idx)} type="button">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3">
        <Button href="/admin/rooms" variant="ghost">Batal</Button>
        <Button disabled={isPending} type="submit" variant="primary">
          {isPending ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Buat Ruangan"}
        </Button>
      </div>
    </form>
  );
}
