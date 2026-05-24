"use server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LiveMusicScheduleType } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatText, t, type TranslationKey } from "@/lib/i18n";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const uploadDir = path.join(process.cwd(), "public", "uploads", "live-music");
const VALID_WEEKDAYS = new Set([0, 1, 2, 3, 4, 5, 6]);
const WEEKDAY_KEYS: Record<number, TranslationKey> = {
  0: "admin.music.weekday.0",
  1: "admin.music.weekday.1",
  2: "admin.music.weekday.2",
  3: "admin.music.weekday.3",
  4: "admin.music.weekday.4",
  5: "admin.music.weekday.5",
  6: "admin.music.weekday.6",
};

function extensionFromFile(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

async function uploadPoster(file: FormDataEntryValue | null, performerName: string) {
  if (!(file instanceof File) || !file.size || !file.type.startsWith("image/")) {
    return "";
  }

  await mkdir(uploadDir, { recursive: true });

  const ext = extensionFromFile(file);
  const safeName = performerName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const fileName = `${safeName || "live-music"}-${Date.now()}-${randomUUID()}.${ext}`;
  const outputPath = path.join(uploadDir, fileName);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(outputPath, bytes);

  return `/uploads/live-music/${fileName}`;
}

function revalidateLiveMusic() {
  revalidatePath("/admin/live-music");
  revalidatePath("/live-music");
  revalidatePath("/");
}

function liveMusicToastUrl(
  pathname: string,
  message: string,
  type: "success" | "error" = "success",
) {
  const params = new URLSearchParams({
    toast: message,
    toastType: type,
  });

  return `${pathname}?${params.toString()}`;
}

function getDateInput(value: FormDataEntryValue | null) {
  return String(value || "").trim();
}

function normalizeTime(value: FormDataEntryValue | null) {
  return String(value || "").trim();
}

function isInvalidTimeRange(startTime: string, endTime: string) {
  return !startTime || !endTime || startTime >= endTime;
}

function getScheduleType(value: FormDataEntryValue | null, fallback: LiveMusicScheduleType = "SPECIAL") {
  return value === "ROUTINE" || value === "SPECIAL" ? value : fallback;
}

function getWeekdayLabel(weekday: number) {
  const key = WEEKDAY_KEYS[weekday];
  return key ? t(key) : String(weekday);
}

function getRoutineWeekdays(formData: FormData) {
  const weekdays = formData
    .getAll("routineWeekdays")
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && VALID_WEEKDAYS.has(value));

  return Array.from(new Set(weekdays));
}

function getSingleWeekday(value: FormDataEntryValue | null) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || !VALID_WEEKDAYS.has(parsed)) return null;
  return parsed;
}

function normalizeSpecialDate(value: FormDataEntryValue | null) {
  const dateInput = getDateInput(value);
  if (!dateInput) return null;
  return new Date(`${dateInput}T00:00:00.000Z`);
}

async function findRoutineConflict({
  weekday,
  startTime,
  endTime,
  excludeId,
}: {
  weekday: number;
  startTime: string;
  endTime: string;
  excludeId?: string;
}) {
  return db.liveMusicSchedule.findFirst({
    where: {
      scheduleType: "ROUTINE",
      weekday,
      status: { not: "CANCELLED" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    },
    select: { id: true, performerName: true, startTime: true, endTime: true, weekday: true },
  });
}

function buildSchedulePayload(formData: FormData, posterUrl: string) {
  return {
    performerName: String(formData.get("performerName") || "").trim(),
    genre: String(formData.get("genre") || "").trim(),
    posterUrl,
    startTime: normalizeTime(formData.get("startTime")),
    endTime: normalizeTime(formData.get("endTime")),
    isFeatured: formData.get("isFeatured") === "on",
  };
}

export async function createSchedule(formData: FormData) {
  await requireAdmin();
  const performerName = String(formData.get("performerName") || "").trim();
  const scheduleType = getScheduleType(formData.get("scheduleType"));
  const uploadedPosterUrl = await uploadPoster(formData.get("poster"), performerName);
  const payload = buildSchedulePayload(formData, uploadedPosterUrl);

  if (!payload.performerName || isInvalidTimeRange(payload.startTime, payload.endTime)) {
    redirect(
      liveMusicToastUrl("/admin/live-music/new", t("admin.music.toast.invalid"), "error"),
    );
  }

  if (scheduleType === "ROUTINE") {
    const weekdays = getRoutineWeekdays(formData);

    if (!weekdays.length) {
      redirect(
        liveMusicToastUrl("/admin/live-music/new", t("admin.music.toast.invalidRoutine"), "error"),
      );
    }

    for (const weekday of weekdays) {
      const conflict = await findRoutineConflict({
        weekday,
        startTime: payload.startTime,
        endTime: payload.endTime,
      });

      if (conflict) {
        redirect(
          liveMusicToastUrl(
            "/admin/live-music/new",
            formatText("admin.music.toast.routineConflict", {
              performer: conflict.performerName,
              day: getWeekdayLabel(weekday),
              start: conflict.startTime ?? "",
              end: conflict.endTime ?? "",
            }),
            "error",
          ),
        );
      }
    }

    await db.liveMusicSchedule.createMany({
      data: weekdays.map((weekday) => ({
        ...payload,
        scheduleType: "ROUTINE",
        weekday,
        scheduleDate: null,
        status: "SCHEDULED",
      })),
    });
    revalidateLiveMusic();
    redirect(
      liveMusicToastUrl(
        "/admin/live-music",
        formatText("admin.music.toast.created", { count: String(weekdays.length) }),
      ),
    );
  }

  const specialDate = normalizeSpecialDate(formData.get("scheduleDate"));
  if (!specialDate) {
    redirect(liveMusicToastUrl("/admin/live-music/new", t("admin.music.toast.invalid"), "error"));
  }

  await db.liveMusicSchedule.create({
    data: {
      ...payload,
      scheduleType: "SPECIAL",
      scheduleDate: specialDate,
      weekday: null,
      status: "SCHEDULED",
    },
  });

  revalidateLiveMusic();
  redirect(liveMusicToastUrl("/admin/live-music", formatText("admin.music.toast.created", { count: "1" })));
}

export async function updateSchedule(id: string, formData: FormData) {
  await requireAdmin();
  const current = await db.liveMusicSchedule.findUnique({
    where: { id },
    select: { posterUrl: true, scheduleType: true },
  });

  if (!current) redirect("/admin/live-music");

  const performerName = String(formData.get("performerName") || "").trim();
  const scheduleType = getScheduleType(formData.get("scheduleType"), current.scheduleType);
  const uploadedPosterUrl = await uploadPoster(formData.get("poster"), performerName);
  const shouldRemovePoster = Boolean(formData.get("removePoster"));

  let nextPosterUrl = current.posterUrl || "";
  if (shouldRemovePoster) {
    nextPosterUrl = "";
  }
  if (uploadedPosterUrl) {
    nextPosterUrl = uploadedPosterUrl;
  }

  const payload = buildSchedulePayload(formData, nextPosterUrl);

  if (!payload.performerName || isInvalidTimeRange(payload.startTime, payload.endTime)) {
    redirect(
      liveMusicToastUrl(`/admin/live-music/${id}/edit`, t("admin.music.toast.invalid"), "error"),
    );
  }

  if (scheduleType === "ROUTINE") {
    const weekday =
      getSingleWeekday(formData.get("weekday")) ?? getRoutineWeekdays(formData)[0] ?? null;

    if (weekday === null) {
      redirect(
        liveMusicToastUrl(`/admin/live-music/${id}/edit`, t("admin.music.toast.invalidRoutine"), "error"),
      );
    }

    const conflict = await findRoutineConflict({
      weekday,
      startTime: payload.startTime,
      endTime: payload.endTime,
      excludeId: id,
    });

    if (conflict) {
      redirect(
        liveMusicToastUrl(
          `/admin/live-music/${id}/edit`,
          formatText("admin.music.toast.routineConflict", {
            performer: conflict.performerName,
            day: getWeekdayLabel(weekday),
            start: conflict.startTime ?? "",
            end: conflict.endTime ?? "",
          }),
          "error",
        ),
      );
    }

    await db.liveMusicSchedule.update({
      where: { id },
      data: {
        ...payload,
        scheduleType: "ROUTINE",
        weekday,
        scheduleDate: null,
      },
    });
    revalidateLiveMusic();
    redirect(liveMusicToastUrl("/admin/live-music", t("admin.music.toast.saved")));
  }

  const specialDate = normalizeSpecialDate(formData.get("scheduleDate"));
  if (!specialDate) {
    redirect(liveMusicToastUrl(`/admin/live-music/${id}/edit`, t("admin.music.toast.invalid"), "error"));
  }

  await db.liveMusicSchedule.update({
    where: { id },
    data: {
      ...payload,
      scheduleType: "SPECIAL",
      weekday: null,
      scheduleDate: specialDate,
    },
  });
  revalidateLiveMusic();
  redirect(liveMusicToastUrl("/admin/live-music", t("admin.music.toast.saved")));
}

export async function cancelSchedule(id: string) {
  await requireAdmin();
  await db.liveMusicSchedule.update({ where: { id }, data: { status: "CANCELLED" } });
  revalidateLiveMusic();
}

export async function finishSchedule(id: string) {
  await requireAdmin();
  await db.liveMusicSchedule.update({ where: { id }, data: { status: "FINISHED" } });
  revalidateLiveMusic();
}

export async function restoreSchedule(id: string) {
  await requireAdmin();
  const schedule = await db.liveMusicSchedule.findUnique({
    where: { id },
    select: { scheduleType: true, scheduleDate: true, weekday: true, startTime: true, endTime: true },
  });

  if (!schedule) redirect("/admin/live-music");

  if (
    schedule.scheduleType === "ROUTINE" &&
    schedule.weekday !== null &&
    schedule.startTime &&
    schedule.endTime
  ) {
    const conflict = await findRoutineConflict({
      weekday: schedule.weekday,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      excludeId: id,
    });

    if (conflict) {
      redirect(
        liveMusicToastUrl(
          "/admin/live-music",
          formatText("admin.music.toast.restoreRoutineConflict", {
            performer: conflict.performerName,
            day: getWeekdayLabel(schedule.weekday),
            start: conflict.startTime ?? "",
            end: conflict.endTime ?? "",
          }),
          "error",
        ),
      );
    }
  }

  await db.liveMusicSchedule.update({ where: { id }, data: { status: "SCHEDULED" } });
  revalidateLiveMusic();
}
