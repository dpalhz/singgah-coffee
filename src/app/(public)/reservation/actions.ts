"use server";

import { createHash } from "node:crypto";
import { Socket } from "node:net";
import { ReservationBookingMode } from "@prisma/client";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { formatDate, waLink } from "@/lib/format";
import { reservationTypeLabel } from "@/lib/i18n";
import { bookingModeLabel, checkReservationCapacity } from "@/lib/reservations";

const RESERVATION_TYPES = [
  "Table Booking",
  "Room / Work Space",
  "Private Event",
  "General Inquiry",
] as const;
const BOOKING_MODES = ["SHARED", "PRIVATE", "CUSTOM"] as const;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const PHONE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;
const IP_ATTEMPT_LIMIT = 5;
const PHONE_ATTEMPT_LIMIT = 3;

const reservationSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama terlalu panjang."),
  customerPhone: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp terlalu pendek.")
    .max(24, "Nomor WhatsApp terlalu panjang.")
    .refine((value) => normalizePhone(value).length >= 10, "Nomor WhatsApp tidak valid."),
  reservationType: z.enum(RESERVATION_TYPES),
  bookingMode: z.enum(BOOKING_MODES),
  reservationDate: z.string().refine(isFutureOrTodayDate, "Tanggal tidak boleh di masa lalu."),
  reservationTime: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Jam harus memakai format HH:MM."),
  peopleCount: z.coerce
    .number({ error: "Jumlah orang wajib diisi." })
    .int("Jumlah orang harus angka bulat.")
    .min(1, "Jumlah orang minimal 1.")
    .max(200, "Untuk rombongan besar, hubungi admin via WhatsApp."),
  roomId: z.string().trim().optional(),
  notes: z.string().trim().max(1000, "Catatan maksimal 1000 karakter.").optional(),
  company: z.string().trim().optional(),
  turnstileToken: z.string().trim().optional(),
});

type ReservationField = keyof z.input<typeof reservationSchema> | "turnstile";

export type ReservationFormValues = Partial<Record<ReservationField, string>>;

export type ReservationFormState = {
  ok: boolean;
  message: string;
  redirectUrl?: string;
  reservationId?: string;
  fieldErrors?: Partial<Record<ReservationField, string>>;
  values?: ReservationFormValues;
  summary?: {
    name: string;
    phone: string;
    date: string;
    time: string;
    people: number;
    type: string;
    roomName: string;
  };
};

type RequestContext = {
  ipHash: string;
  phoneHash?: string;
  remoteIp?: string;
  userAgentHash: string;
};

type AttemptOutcome = "ACCEPTED" | "REJECTED" | "DUPLICATE" | "SPAM";
type RedisPipelineItem = { result?: unknown; error?: string };
type RespParseResult = { value: unknown; offset: number };

export async function createReservation(
  _state: ReservationFormState,
  formData: FormData,
): Promise<ReservationFormState> {
  const rawValues = getRawValues(formData);
  const context = await getRequestContext();

  if (rawValues.company) {
    await recordSubmissionAttempt(context, "SPAM", "honeypot");
    return {
      ok: false,
      message: "Permintaan tidak dapat diproses.",
      values: rawValues,
    };
  }

  const parsed = reservationSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Cek kembali data reservasi yang kamu isi.",
      fieldErrors: flattenErrors(parsed.error),
      values: rawValues,
    };
  }

  const data = parsed.data;
  const normalizedPhone = normalizePhone(data.customerPhone);
  const phoneHash = hashValue(normalizedPhone);
  const requestContext = { ...context, phoneHash };

  const limited = await isRateLimited(requestContext);
  if (limited) {
    await recordSubmissionAttempt(requestContext, "REJECTED", "rate_limited");
    return {
      ok: false,
      message:
        "Terlalu banyak percobaan reservasi. Coba lagi beberapa menit lagi atau hubungi admin via WhatsApp.",
      values: rawValues,
    };
  }

  const turnstile = await verifyTurnstile(data.turnstileToken, context.remoteIp);
  if (!turnstile.ok) {
    await recordSubmissionAttempt(requestContext, "REJECTED", "turnstile");
    return {
      ok: false,
      message: turnstile.message,
      fieldErrors: { turnstile: turnstile.message },
      values: rawValues,
    };
  }

  const roomId = data.roomId || null;
  const room = roomId
    ? await db.room.findFirst({
        where: { id: roomId, isAvailable: true },
        select: { id: true, name: true },
      })
    : null;

  if (roomId && !room) {
    return {
      ok: false,
      message: "Pilihan ruangan tidak tersedia. Pilih ruangan lain atau tanpa ruangan khusus.",
      fieldErrors: { roomId: "Ruangan tidak tersedia." },
      values: rawValues,
    };
  }

  const reservationDate = new Date(`${data.reservationDate}T00:00:00`);
  const capacityCheck = await checkReservationCapacity({
    roomId,
    reservationDate,
    reservationTime: data.reservationTime,
    peopleCount: data.peopleCount,
    bookingMode: data.bookingMode,
  });

  if (!capacityCheck.ok) {
    return {
      ok: false,
      message: `${capacityCheck.reason} Pilih mode custom atau hubungi admin via WhatsApp untuk penyesuaian.`,
      fieldErrors: { bookingMode: "Slot ini perlu penyesuaian admin." },
      values: rawValues,
    };
  }

  const duplicate = await db.reservationRequest.findFirst({
    where: {
      customerPhone: normalizedPhone,
      bookingMode: data.bookingMode,
      reservationDate,
      reservationTime: data.reservationTime,
      peopleCount: data.peopleCount,
      roomId,
      createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
    },
    select: { id: true },
  });

  const target = await getReservationWhatsappTarget();
  const roomName = room?.name ?? "Fleksibel / tanpa ruangan khusus";

  if (duplicate) {
    await recordSubmissionAttempt(requestContext, "DUPLICATE", "duplicate_request");
    return buildSuccessState({
      reservationId: duplicate.id,
      target,
      name: data.customerName,
      phone: normalizedPhone,
      type: data.reservationType,
      bookingMode: data.bookingMode,
      date: data.reservationDate,
      time: data.reservationTime,
      people: data.peopleCount,
      notes: data.notes ?? "",
      roomName,
      message:
        "Permintaan serupa sudah tercatat. Kamu bisa lanjut WhatsApp untuk follow up ke admin.",
    });
  }

  const reservation = await db.reservationRequest.create({
    data: {
      customerName: data.customerName,
      customerPhone: normalizedPhone,
      reservationType: data.reservationType,
      bookingMode: data.bookingMode,
      reservationDate,
      reservationTime: data.reservationTime,
      peopleCount: data.peopleCount,
      roomId,
      notes: data.notes || null,
    },
    select: { id: true },
  });

  await recordSubmissionAttempt(requestContext, "ACCEPTED", null);

  return buildSuccessState({
    reservationId: reservation.id,
    target,
    name: data.customerName,
    phone: normalizedPhone,
    type: data.reservationType,
    bookingMode: data.bookingMode,
    date: data.reservationDate,
    time: data.reservationTime,
    people: data.peopleCount,
    notes: data.notes ?? "",
    roomName,
    message: "Permintaan reservasi diterima. Admin akan menghubungi untuk konfirmasi ketersediaan.",
  });
}

function getRawValues(formData: FormData): ReservationFormValues {
  return {
    customerName: String(formData.get("customerName") || ""),
    customerPhone: String(formData.get("customerPhone") || ""),
    reservationType: String(formData.get("reservationType") || "Table Booking"),
    bookingMode: String(formData.get("bookingMode") || "SHARED"),
    reservationDate: String(formData.get("reservationDate") || ""),
    reservationTime: String(formData.get("reservationTime") || ""),
    peopleCount: String(formData.get("peopleCount") || "2"),
    roomId: String(formData.get("roomId") || ""),
    notes: String(formData.get("notes") || ""),
    company: String(formData.get("company") || ""),
    turnstileToken: String(formData.get("cf-turnstile-response") || ""),
  };
}

function flattenErrors(error: z.ZodError): Partial<Record<ReservationField, string>> {
  const flattened = error.flatten().fieldErrors as Partial<Record<ReservationField, string[]>>;

  return Object.fromEntries(
    Object.entries(flattened)
      .map(([field, messages]) => [field, messages?.[0]])
      .filter((entry): entry is [ReservationField, string] => Boolean(entry[1])),
  );
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function isFutureOrTodayDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
}

async function getReservationWhatsappTarget() {
  const [setting, contact] = await Promise.all([
    db.siteSetting.findFirst(),
    db.contactInfo.findFirst(),
  ]);

  return (
    setting?.defaultWhatsapp ||
    contact?.whatsapp ||
    process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP ||
    "6282114140822"
  );
}

function buildSuccessState({
  reservationId,
  target,
  name,
  phone,
  type,
  bookingMode,
  date,
  time,
  people,
  notes,
  roomName,
  message,
}: {
  reservationId: string;
  target: string;
  name: string;
  phone: string;
  type: (typeof RESERVATION_TYPES)[number];
  bookingMode: ReservationBookingMode;
  date: string;
  time: string;
  people: number;
  notes: string;
  roomName: string;
  message: string;
}): ReservationFormState {
  const whatsappMessage = `Halo Singgah Coffee, saya ingin konfirmasi permintaan reservasi.

Request ID: ${reservationId}
Nama: ${name}
Nomor WhatsApp: ${phone}
Jenis reservasi: ${reservationTypeLabel(type)}
Mode reservasi: ${bookingModeLabel(bookingMode)}
Tanggal: ${formatDate(date)}
Jam: ${time}
Jumlah orang: ${people}
Pilihan area/ruangan: ${roomName}
Catatan: ${notes || "-"}

Reservasi ini masih menunggu konfirmasi admin.`;

  return {
    ok: true,
    message,
    reservationId,
    redirectUrl: waLink(target, whatsappMessage),
    summary: {
      name,
      phone,
      date: formatDate(date),
      time,
      people,
      type: `${reservationTypeLabel(type)} - ${bookingModeLabel(bookingMode)}`,
      roomName,
    },
  };
}

async function verifyTurnstile(
  token?: string,
  remoteIp?: string,
): Promise<{ ok: boolean; message: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true, message: "" };

  if (!token) {
    return {
      ok: false,
      message: "Verifikasi keamanan belum lengkap. Coba centang ulang verifikasi.",
    };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set("remoteip", remoteIp);

    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
    });
    const result = (await response.json()) as { success?: boolean };

    if (result.success) return { ok: true, message: "" };
  } catch (error) {
    console.error("Turnstile verification failed", error);
  }

  return {
    ok: false,
    message: "Verifikasi keamanan gagal. Coba refresh halaman lalu kirim ulang.",
  };
}

async function getRequestContext(): Promise<RequestContext> {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const remoteIp = forwardedFor || headerStore.get("x-real-ip") || undefined;
  const userAgent = headerStore.get("user-agent") || "unknown";

  return {
    ipHash: hashValue(remoteIp || "unknown"),
    remoteIp,
    userAgentHash: hashValue(userAgent),
  };
}

function hashValue(value: string) {
  const secret =
    process.env.NEXTAUTH_SECRET || process.env.TURNSTILE_SECRET_KEY || "singgah-reservation";
  return createHash("sha256").update(`${secret}:${value}`).digest("hex");
}

async function isRateLimited(context: RequestContext) {
  const now = Date.now();
  const ipKey = `reservation:rl:ip:${context.ipHash}:${Math.floor(now / RATE_LIMIT_WINDOW_MS)}`;
  const phoneKey = context.phoneHash
    ? `reservation:rl:phone:${context.phoneHash}:${Math.floor(now / PHONE_LIMIT_WINDOW_MS)}`
    : null;
  const commands: unknown[][] = [
    ["INCR", ipKey],
    ["EXPIRE", ipKey, Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)],
  ];

  if (phoneKey) {
    commands.push(
      ["INCR", phoneKey],
      ["EXPIRE", phoneKey, Math.ceil(PHONE_LIMIT_WINDOW_MS / 1000)],
    );
  }

  try {
    const result = await redisPipeline(commands);
    if (!result) return process.env.NODE_ENV === "production";

    const ipAttempts = Number(result[0]?.result ?? 0);
    const phoneAttempts = phoneKey ? Number(result[2]?.result ?? 0) : 0;

    return ipAttempts >= IP_ATTEMPT_LIMIT || phoneAttempts >= PHONE_ATTEMPT_LIMIT;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("Reservation Redis rate limit is unavailable", error);
    }
    return false;
  }
}

async function recordSubmissionAttempt(
  context: RequestContext,
  outcome: AttemptOutcome,
  reason: string | null,
) {
  const now = Date.now();
  const windowKey = Math.floor(now / RATE_LIMIT_WINDOW_MS);

  try {
    await redisPipeline([
      ["INCR", `reservation:attempt:${outcome.toLowerCase()}:${windowKey}`],
      [
        "EXPIRE",
        `reservation:attempt:${outcome.toLowerCase()}:${windowKey}`,
        Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
      ],
      [
        "SETEX",
        `reservation:last:${context.ipHash}`,
        Math.ceil(PHONE_LIMIT_WINDOW_MS / 1000),
        `${outcome}:${reason ?? "ok"}`,
      ],
    ]);
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("Reservation submission attempt was not recorded in Redis", error);
    }
  }
}

async function redisPipeline(commands: unknown[][]): Promise<RedisPipelineItem[] | null> {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) return redisTcpPipeline(redisUrl, commands);

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "REDIS_URL or UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN is not configured.",
      );
    }
    return null;
  }

  const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Redis pipeline failed with status ${response.status}`);
  }

  const result = (await response.json()) as RedisPipelineItem[];
  const failed = result.find((item) => item.error);
  if (failed) throw new Error(failed.error);

  return result;
}

async function redisTcpPipeline(
  redisUrl: string,
  commands: unknown[][],
): Promise<RedisPipelineItem[]> {
  const url = new URL(redisUrl);
  const socket = new Socket();
  const setupCommands: unknown[][] = [];

  if (url.password) setupCommands.push(["AUTH", decodeURIComponent(url.password)]);

  const db = url.pathname.replace("/", "");
  if (db) setupCommands.push(["SELECT", db]);

  const allCommands = [...setupCommands, ...commands];

  return await new Promise((resolve, reject) => {
    let buffer = Buffer.alloc(0);
    const replies: RedisPipelineItem[] = [];
    const timeout = windowlessTimeout(() => {
      socket.destroy();
      reject(new Error("Redis TCP pipeline timed out."));
    }, 2500);

    socket.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });

    socket.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);

      try {
        let offset = 0;
        while (replies.length < allCommands.length) {
          const parsed = parseResp(buffer, offset);
          if (!parsed) break;

          replies.push(formatRedisReply(parsed.value));
          offset = parsed.offset;
        }

        if (offset > 0) buffer = buffer.subarray(offset);

        if (replies.length === allCommands.length) {
          clearTimeout(timeout);
          socket.end();
          resolve(replies.slice(setupCommands.length));
        }
      } catch (error) {
        clearTimeout(timeout);
        socket.destroy();
        reject(error);
      }
    });

    socket.connect(Number(url.port || 6379), url.hostname, () => {
      socket.write(Buffer.concat(allCommands.map(encodeRedisCommand)));
    });
  });
}

function encodeRedisCommand(command: unknown[]) {
  const parts = command.map((item) => Buffer.from(String(item)));
  const chunks: Buffer[] = [Buffer.from(`*${parts.length}\r\n`)];

  for (const part of parts) {
    chunks.push(Buffer.from(`$${part.length}\r\n`), part, Buffer.from("\r\n"));
  }

  return Buffer.concat(chunks);
}

function parseResp(buffer: Buffer, offset: number): RespParseResult | null {
  if (offset >= buffer.length) return null;

  const type = String.fromCharCode(buffer[offset]);
  const lineEnd = buffer.indexOf("\r\n", offset);
  if (lineEnd === -1) return null;

  const line = buffer.subarray(offset + 1, lineEnd).toString();
  const nextOffset = lineEnd + 2;

  if (type === "+") return { value: line, offset: nextOffset };
  if (type === "-") return { value: new Error(line), offset: nextOffset };
  if (type === ":") return { value: Number(line), offset: nextOffset };

  if (type === "$") {
    const length = Number(line);
    if (length === -1) return { value: null, offset: nextOffset };

    const valueEnd = nextOffset + length;
    if (buffer.length < valueEnd + 2) return null;

    return {
      value: buffer.subarray(nextOffset, valueEnd).toString(),
      offset: valueEnd + 2,
    };
  }

  if (type === "*") {
    const length = Number(line);
    const values: unknown[] = [];
    let cursor = nextOffset;

    for (let index = 0; index < length; index += 1) {
      const parsed = parseResp(buffer, cursor);
      if (!parsed) return null;
      values.push(parsed.value);
      cursor = parsed.offset;
    }

    return { value: values, offset: cursor };
  }

  throw new Error(`Unsupported Redis response type: ${type}`);
}

function formatRedisReply(value: unknown): RedisPipelineItem {
  if (value instanceof Error) return { error: value.message };
  return { result: value };
}

function windowlessTimeout(callback: () => void, ms: number) {
  return setTimeout(callback, ms);
}
