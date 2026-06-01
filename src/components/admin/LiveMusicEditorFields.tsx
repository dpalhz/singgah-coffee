"use client";

import { useState } from "react";
import type { LiveMusicSchedule, LiveMusicScheduleType } from "@prisma/client";
import { ImagePlus, Mic2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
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
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
            <Mic2 className="h-5 w-5" />
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field htmlFor="performerName" label={t("admin.music.performer")} required>
            <Input
              defaultValue={schedule?.performerName ?? ""}
              id="performerName"
              name="performerName"
              placeholder={t("admin.music.form.performerPlaceholder")}
              required
            />
          </Field>
          <Field htmlFor="genre" label={t("admin.music.genre")}>
            <Input
              defaultValue={schedule?.genre ?? ""}
              id="genre"
              name="genre"
              placeholder={t("admin.music.form.genrePlaceholder")}
            />
          </Field>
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
          <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_72%,transparent)] p-4 md:grid-cols-[96px_1fr_auto] md:items-center">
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
              className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] transition hover:border-[color-mix(in_srgb,var(--danger)_45%,var(--line))] hover:text-[var(--danger-ink)]"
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

        <Field
          description={t("admin.music.form.posterFormat")}
          htmlFor="poster"
          label={t("admin.music.form.uploadPoster")}
        >
          <label
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            htmlFor="poster"
          >
            <ImagePlus size={16} />
            {t("admin.music.form.uploadPoster")}
          </label>
          <input accept="image/*" className="sr-only" id="poster" name="poster" type="file" />
        </Field>

      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.music.form.schedule")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.music.form.scheduleTitle")}</h2>
        </div>

        <Field className="md:max-w-xs" htmlFor="scheduleType" label={t("admin.music.form.scheduleType")}>
          <Select
            id="scheduleType"
            name="scheduleType"
            onChange={(event) => setScheduleType(event.target.value as LiveMusicScheduleType)}
            value={scheduleType}
          >
            <option value="SPECIAL">{t("admin.music.type.special")}</option>
            <option value="ROUTINE">{t("admin.music.type.routine")}</option>
          </Select>
        </Field>

        <div
          className={
            scheduleType === "ROUTINE" && !isEditing
              ? "grid gap-4 md:grid-cols-2"
              : "grid gap-4 md:grid-cols-3"
          }
        >
          {scheduleType === "SPECIAL" ? (
            <Field
              htmlFor="scheduleDate"
              label={t("admin.music.form.specialDate")}
              required={scheduleType === "SPECIAL"}
            >
              <Input
                defaultValue={scheduleDateValue}
                id="scheduleDate"
                name="scheduleDate"
                required={scheduleType === "SPECIAL"}
                type="date"
              />
            </Field>
          ) : null}

          {scheduleType === "ROUTINE" && isEditing ? (
            <Field
              htmlFor="weekday"
              label={t("admin.music.form.weekday")}
              required={scheduleType === "ROUTINE"}
            >
              <Select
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
              </Select>
            </Field>
          ) : null}

          <Field htmlFor="startTime" label={t("admin.events.startTime")} required>
            <Input
              defaultValue={schedule?.startTime ?? ""}
              id="startTime"
              name="startTime"
              placeholder="20:00"
              required
            />
          </Field>
          <Field htmlFor="endTime" label={t("admin.events.endTime")} required>
            <Input
              defaultValue={schedule?.endTime ?? ""}
              id="endTime"
              name="endTime"
              placeholder="23:00"
              required
            />
          </Field>
        </div>

        {scheduleType === "ROUTINE" && isEditing ? (
          <p className="subtle text-xs">{t("admin.music.form.editRoutineHint")}</p>
        ) : null}

        {scheduleType === "ROUTINE" && !isEditing ? (
          <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_64%,transparent)] p-4">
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
