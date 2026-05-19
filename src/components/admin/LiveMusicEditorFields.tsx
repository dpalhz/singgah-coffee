"use client";

import { useState } from "react";
import type { LiveMusicSchedule, LiveMusicScheduleType } from "@prisma/client";
import { ChevronDown, ImagePlus, Mic2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const WEEKDAY_OPTIONS = [
  { value: "1", key: "admin.music.weekday.1" },
  { value: "2", key: "admin.music.weekday.2" },
  { value: "3", key: "admin.music.weekday.3" },
  { value: "4", key: "admin.music.weekday.4" },
  { value: "5", key: "admin.music.weekday.5" },
  { value: "6", key: "admin.music.weekday.6" },
  { value: "0", key: "admin.music.weekday.0" },
] as const;

export function LiveMusicEditorFields({ schedule }: { schedule?: LiveMusicSchedule }) {
  const isEditing = Boolean(schedule);
  const initialScheduleType: LiveMusicScheduleType = schedule?.scheduleType ?? "SPECIAL";
  const [scheduleType, setScheduleType] = useState<LiveMusicScheduleType>(initialScheduleType);
  const [isPosterMarkedForRemoval, setIsPosterMarkedForRemoval] = useState(false);

  const scheduleDateValue = schedule?.scheduleDate
    ? new Date(schedule.scheduleDate).toISOString().slice(0, 10)
    : "";

  const routineWeekdayValue = schedule?.weekday !== null && schedule?.weekday !== undefined
    ? String(schedule.weekday)
    : "";

  return (
    <div className="grid gap-6">
      <section className="card grid gap-5 p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
              {t("admin.music.form.overview")}
            </p>
            <h2 className="mt-2 text-xl font-black">
              {schedule ? t("admin.music.form.editTitle") : t("admin.music.add")}
            </h2>
            <p className="subtle mt-1 text-sm">{t("admin.music.form.subtitle")}</p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,white)] text-[var(--accent)]">
            <Mic2 className="h-5 w-5" />
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="performerName">
              {t("admin.music.performer")}
            </label>
            <input
              className="input"
              defaultValue={schedule?.performerName ?? ""}
              id="performerName"
              name="performerName"
              placeholder={t("admin.music.form.performerPlaceholder")}
              required
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="genre">
              {t("admin.music.genre")}
            </label>
            <input
              className="input"
              defaultValue={schedule?.genre ?? ""}
              id="genre"
              name="genre"
              placeholder={t("admin.music.form.genrePlaceholder")}
            />
          </div>
        </div>

        <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border bg-[var(--input)] px-4 text-sm font-bold">
          <input
            className="h-4 w-4 accent-[var(--accent)]"
            defaultChecked={schedule?.isFeatured ?? false}
            name="isFeatured"
            type="checkbox"
          />
          {t("admin.music.form.featured")}
        </label>
      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.music.form.media")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.music.form.posterTitle")}</h2>
          <p className="subtle mt-1 text-sm">{t("admin.music.form.posterSubtitle")}</p>
        </div>

        {schedule?.posterUrl && !isPosterMarkedForRemoval ? (
          <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-white/70 p-4 md:grid-cols-[96px_1fr_auto] md:items-center">
            <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={schedule.performerName}
                className="h-24 w-24 object-cover"
                src={schedule.posterUrl}
              />
            </div>
            <div>
              <p className="text-sm font-black">{t("admin.music.form.currentPoster")}</p>
              <p className="subtle mt-1 text-sm break-all">{schedule.posterUrl}</p>
            </div>
            <button
              className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] transition hover:border-red-300 hover:text-red-500"
              onClick={() => setIsPosterMarkedForRemoval(true)}
              title={t("admin.music.form.removePoster")}
              type="button"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ) : null}

        {isPosterMarkedForRemoval ? (
          <>
            <input name="removePoster" type="hidden" value="1" />
            <p className="subtle text-sm">{t("admin.music.form.removePoster")}</p>
          </>
        ) : null}

        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="poster">
            {t("admin.music.form.uploadPoster")}
          </label>
          <label
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            htmlFor="poster"
          >
            <ImagePlus size={16} />
            {t("admin.music.form.uploadPoster")}
          </label>
          <p className="subtle text-xs">{t("admin.music.form.posterFormat")}</p>
          <input accept="image/*" className="sr-only" id="poster" name="poster" type="file" />
        </div>

      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.music.form.schedule")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.music.form.scheduleTitle")}</h2>
        </div>

        <div className="grid gap-2 md:max-w-xs">
          <label className="text-sm font-bold" htmlFor="scheduleType">
            {t("admin.music.form.scheduleType")}
          </label>
          <div className="relative">
            <select
              className="input appearance-none pr-10"
              id="scheduleType"
              name="scheduleType"
              onChange={(event) => setScheduleType(event.target.value as LiveMusicScheduleType)}
              value={scheduleType}
            >
              <option value="SPECIAL">{t("admin.music.type.special")}</option>
              <option value="ROUTINE">{t("admin.music.type.routine")}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          </div>
        </div>

        <div
          className={
            scheduleType === "ROUTINE" && !isEditing
              ? "grid gap-4 md:grid-cols-2"
              : "grid gap-4 md:grid-cols-3"
          }
        >
          {scheduleType === "SPECIAL" ? (
            <div className="grid gap-2">
              <label className="text-sm font-bold" htmlFor="scheduleDate">
                {t("admin.music.form.specialDate")}
              </label>
              <input
                className="input"
                defaultValue={scheduleDateValue}
                id="scheduleDate"
                name="scheduleDate"
                required={scheduleType === "SPECIAL"}
                type="date"
              />
            </div>
          ) : null}

          {scheduleType === "ROUTINE" && isEditing ? (
            <div className="grid gap-2">
              <label className="text-sm font-bold" htmlFor="weekday">
                {t("admin.music.form.weekday")}
              </label>
              <div className="relative">
                <select
                  className="input appearance-none pr-10"
                  defaultValue={routineWeekdayValue}
                  id="weekday"
                  name="weekday"
                  required={scheduleType === "ROUTINE"}
                >
                  <option value="">-</option>
                  {WEEKDAY_OPTIONS.map((day) => (
                    <option key={day.value} value={day.value}>
                      {t(day.key)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              </div>
            </div>
          ) : null}

          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="startTime">
              {t("admin.events.startTime")}
            </label>
            <input
              className="input"
              defaultValue={schedule?.startTime ?? ""}
              id="startTime"
              name="startTime"
              placeholder="20:00"
              required
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="endTime">
              {t("admin.events.endTime")}
            </label>
            <input
              className="input"
              defaultValue={schedule?.endTime ?? ""}
              id="endTime"
              name="endTime"
              placeholder="23:00"
              required
            />
          </div>
        </div>

        {scheduleType === "ROUTINE" && isEditing ? (
          <p className="subtle text-xs">{t("admin.music.form.editRoutineHint")}</p>
        ) : null}

        {scheduleType === "ROUTINE" && !isEditing ? (
          <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-white/60 p-4">
            <div>
              <p className="text-sm font-black">{t("admin.music.form.routineDays")}</p>
              <p className="subtle mt-1 text-sm">{t("admin.music.form.routineDaysHint")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {WEEKDAY_OPTIONS.map((day) => (
                <label
                  className="border-line inline-flex min-h-10 items-center gap-2 rounded-xl border bg-[var(--input)] px-3 text-sm font-bold"
                  key={day.value}
                >
                  <input
                    className="h-4 w-4 accent-[var(--accent)]"
                    defaultChecked={day.value === "1"}
                    name="routineWeekdays"
                    type="checkbox"
                    value={day.value}
                  />
                  {t(day.key)}
                </label>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-4 md:p-5">
        <p className="subtle text-sm">
          {schedule
            ? t("admin.music.form.updateHint")
            : t("admin.music.form.createHint")}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button href="/admin/live-music" variant="secondary">
            {t("common.back")}
          </Button>
          <Button prefix={<Plus className="h-4 w-4" />} type="submit" variant="primary">
            {schedule ? t("common.save") : t("common.create")}
          </Button>
        </div>
      </div>
    </div>
  );
}
