import { ReservationBookingMode, ReservationStatus, type Room } from "@prisma/client";
import { db } from "@/lib/db";

export type ReservationCapacityCheck = {
  ok: boolean;
  reason?: string;
  confirmedSharedSeats: number;
  confirmedPrivateCount: number;
  remainingSeats: number | null;
};

type CapacityInput = {
  roomId: string | null;
  reservationDate: Date;
  reservationTime: string;
  peopleCount: number;
  bookingMode: ReservationBookingMode;
  excludeReservationId?: string;
};

export function bookingModeLabel(mode: ReservationBookingMode | string) {
  if (mode === "PRIVATE") return "Full / privat";
  if (mode === "CUSTOM") return "Custom admin";
  return "Sharing seat";
}

export async function checkReservationCapacity(
  input: CapacityInput,
): Promise<ReservationCapacityCheck> {
  if (!input.roomId || input.bookingMode === ReservationBookingMode.CUSTOM) {
    return {
      ok: true,
      confirmedSharedSeats: 0,
      confirmedPrivateCount: 0,
      remainingSeats: null,
    };
  }

  const room = await db.room.findFirst({
    where: { id: input.roomId, isAvailable: true },
    select: { id: true, name: true, capacity: true },
  });

  if (!room) {
    return {
      ok: false,
      reason: "Ruangan tidak tersedia.",
      confirmedSharedSeats: 0,
      confirmedPrivateCount: 0,
      remainingSeats: null,
    };
  }

  const confirmed = await db.reservationRequest.findMany({
    where: {
      roomId: input.roomId,
      reservationDate: input.reservationDate,
      reservationTime: input.reservationTime,
      status: ReservationStatus.CONFIRMED,
      id: input.excludeReservationId ? { not: input.excludeReservationId } : undefined,
    },
    select: { bookingMode: true, peopleCount: true },
  });

  return scoreReservationCapacity(input, room, confirmed);
}

type ConfirmedReservation = {
  bookingMode: ReservationBookingMode;
  peopleCount: number;
};

function scoreReservationCapacity(
  input: CapacityInput,
  room: { name: string; capacity: number | null },
  confirmed: ConfirmedReservation[],
): ReservationCapacityCheck {
  const confirmedPrivateCount = confirmed.filter(
    (reservation) => reservation.bookingMode === "PRIVATE",
  ).length;
  const confirmedSharedSeats = confirmed
    .filter(
      (reservation) =>
        reservation.bookingMode === "SHARED" || reservation.bookingMode === "CUSTOM",
    )
    .reduce((total, reservation) => total + reservation.peopleCount, 0);
  const remainingSeats =
    room.capacity == null ? null : Math.max(room.capacity - confirmedSharedSeats, 0);

  if (room.capacity != null && input.peopleCount > room.capacity) {
    return {
      ok: false,
      reason: `${room.name} maksimal ${room.capacity} orang untuk arrangement standar.`,
      confirmedSharedSeats,
      confirmedPrivateCount,
      remainingSeats,
    };
  }

  if (confirmedPrivateCount > 0) {
    return {
      ok: false,
      reason: `${room.name} sudah dibooking full/private di slot ini.`,
      confirmedSharedSeats,
      confirmedPrivateCount,
      remainingSeats,
    };
  }

  if (input.bookingMode === ReservationBookingMode.PRIVATE && confirmedSharedSeats > 0) {
    return {
      ok: false,
      reason: `${room.name} sudah punya reservasi sharing di slot ini.`,
      confirmedSharedSeats,
      confirmedPrivateCount,
      remainingSeats,
    };
  }

  if (
    input.bookingMode === ReservationBookingMode.SHARED &&
    room.capacity != null &&
    confirmedSharedSeats + input.peopleCount > room.capacity
  ) {
    return {
      ok: false,
      reason: `Sisa seat ${room.name} untuk slot ini hanya ${remainingSeats} orang.`,
      confirmedSharedSeats,
      confirmedPrivateCount,
      remainingSeats,
    };
  }

  return {
    ok: true,
    confirmedSharedSeats,
    confirmedPrivateCount,
    remainingSeats,
  };
}

export async function checkReservationCapacities<TKey extends string>(
  inputs: Array<CapacityInput & { key: TKey }>,
): Promise<Map<TKey, ReservationCapacityCheck>> {
  const result = new Map<TKey, ReservationCapacityCheck>();
  if (!inputs.length) return result;

  const emptyResult: ReservationCapacityCheck = {
    ok: true,
    confirmedSharedSeats: 0,
    confirmedPrivateCount: 0,
    remainingSeats: null,
  };

  const slotInputs = inputs.filter(
    (input) => input.roomId && input.bookingMode !== ReservationBookingMode.CUSTOM,
  );

  for (const input of inputs) {
    if (!input.roomId || input.bookingMode === ReservationBookingMode.CUSTOM) {
      result.set(input.key, emptyResult);
    }
  }

  if (!slotInputs.length) return result;

  const roomIds = Array.from(
    new Set(slotInputs.map((input) => input.roomId).filter((id): id is string => Boolean(id))),
  );

  const rooms = await db.room.findMany({
    where: { id: { in: roomIds }, isAvailable: true },
    select: { id: true, name: true, capacity: true },
  });
  const roomById = new Map(rooms.map((room) => [room.id, room]));

  // Build OR clauses for distinct (roomId, date, time) slots so we hit the DB once.
  const slotMap = new Map<
    string,
    { roomId: string; reservationDate: Date; reservationTime: string }
  >();
  for (const input of slotInputs) {
    if (!input.roomId) continue;
    const key = `${input.roomId}|${input.reservationDate.toISOString()}|${input.reservationTime}`;
    if (!slotMap.has(key)) {
      slotMap.set(key, {
        roomId: input.roomId,
        reservationDate: input.reservationDate,
        reservationTime: input.reservationTime,
      });
    }
  }

  const confirmedRows = slotMap.size
    ? await db.reservationRequest.findMany({
        where: {
          status: ReservationStatus.CONFIRMED,
          OR: Array.from(slotMap.values()).map((slot) => ({
            roomId: slot.roomId,
            reservationDate: slot.reservationDate,
            reservationTime: slot.reservationTime,
          })),
        },
        select: {
          id: true,
          roomId: true,
          reservationDate: true,
          reservationTime: true,
          bookingMode: true,
          peopleCount: true,
        },
      })
    : [];

  const confirmedBySlot = new Map<
    string,
    Array<{ id: string; bookingMode: ReservationBookingMode; peopleCount: number }>
  >();
  for (const row of confirmedRows) {
    if (!row.roomId) continue;
    const key = `${row.roomId}|${row.reservationDate.toISOString()}|${row.reservationTime}`;
    const list = confirmedBySlot.get(key);
    const entry = { id: row.id, bookingMode: row.bookingMode, peopleCount: row.peopleCount };
    if (list) list.push(entry);
    else confirmedBySlot.set(key, [entry]);
  }

  for (const input of slotInputs) {
    if (!input.roomId) continue;
    const room = roomById.get(input.roomId);
    if (!room) {
      result.set(input.key, {
        ok: false,
        reason: "Ruangan tidak tersedia.",
        confirmedSharedSeats: 0,
        confirmedPrivateCount: 0,
        remainingSeats: null,
      });
      continue;
    }

    const slotKey = `${input.roomId}|${input.reservationDate.toISOString()}|${input.reservationTime}`;
    const confirmed = (confirmedBySlot.get(slotKey) ?? []).filter(
      (row) => row.id !== input.excludeReservationId,
    );

    result.set(input.key, scoreReservationCapacity(input, room, confirmed));
  }

  return result;
}

export function getRoomAvailabilitySummary(
  room: Pick<Room, "capacity"> & {
    reservations: Array<{
      bookingMode: ReservationBookingMode;
      peopleCount: number;
      status: ReservationStatus;
    }>;
  },
) {
  const confirmed = room.reservations.filter(
    (reservation) => reservation.status === ReservationStatus.CONFIRMED,
  );
  const hasPrivateBooking = confirmed.some(
    (reservation) => reservation.bookingMode === ReservationBookingMode.PRIVATE,
  );
  const confirmedSharedSeats = confirmed
    .filter(
      (reservation) =>
        reservation.bookingMode === ReservationBookingMode.SHARED ||
        reservation.bookingMode === ReservationBookingMode.CUSTOM,
    )
    .reduce((total, reservation) => total + reservation.peopleCount, 0);
  const remainingSeats =
    room.capacity == null ? null : Math.max(room.capacity - confirmedSharedSeats, 0);

  return {
    confirmedSharedSeats,
    hasPrivateBooking,
    remainingSeats,
  };
}
