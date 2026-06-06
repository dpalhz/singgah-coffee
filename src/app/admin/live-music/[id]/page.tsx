import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, ImageIcon, Music4 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getAdminReturnTo } from "@/lib/admin-navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { cancelSchedule, finishSchedule, restoreSchedule } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

const WEEKDAY_LABELS: Record<number, string> = {
  0: "Minggu",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

export default async function LiveMusicDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.liveMusic.detail);
  if (denied) return denied;
  const { id } = await params;
  const requestHeaders = await headers();
  const backHref = getAdminReturnTo(
    await searchParams,
    "/admin/live-music",
    requestHeaders.get("referer"),
  );
  const schedule = await db.liveMusicSchedule.findUnique({ where: { id } });

  if (!schedule) notFound();

  return (
    <AdminShell title={t("admin.music.title")}>
      <div className="grid gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              href={backHref}
              prefix={<ArrowLeft className="h-4 w-4" />}
              size="sm"
              variant="ghost"
            >
              {t("common.back")}
            </Button>
            <div>
              <h1 className="text-xl font-black">{schedule.performerName}</h1>
              <p className="subtle text-sm">{schedule.genre || t("admin.music.noGenre")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge dot variant={getStatusVariant(schedule.status)}>
              {statusLabel(schedule.status)}
            </StatusBadge>
            {schedule.isFeatured ? (
              <StatusBadge variant="accent">{t("admin.music.featured")}</StatusBadge>
            ) : null}
          </div>
        </div>

        {/* Content */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Poster */}
          <div className="card grid place-items-center overflow-hidden bg-[var(--surface)]">
            {schedule.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={schedule.performerName}
                className="aspect-square w-full object-cover"
                src={schedule.posterUrl}
              />
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 text-[var(--muted)]">
                <Music4 className="h-12 w-12" />
                <p className="text-sm">Belum ada poster</p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="grid gap-4">
            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Jadwal
              </h2>
              <div className="mt-4 grid gap-3">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                  <div>
                    <p className="text-sm font-bold">
                      {schedule.scheduleType === "ROUTINE" ? "Tipe Rutin" : "Tanggal Spesial"}
                    </p>
                    <p className="mt-0.5 text-sm">
                      {schedule.scheduleType === "ROUTINE"
                        ? WEEKDAY_LABELS[schedule.weekday ?? -1] || "-"
                        : schedule.scheduleDate
                          ? formatDate(schedule.scheduleDate)
                          : "-"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                  <div>
                    <p className="text-sm font-bold">Waktu</p>
                    <p className="mt-0.5 text-sm">
                      {[schedule.startTime, schedule.endTime].filter(Boolean).join(" - ") ||
                        t("admin.music.noTime")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Tipe Jadwal
              </h2>
              <div className="mt-3">
                <StatusBadge variant={schedule.scheduleType === "ROUTINE" ? "info" : "accent"}>
                  {schedule.scheduleType === "ROUTINE"
                    ? t("admin.music.type.routine")
                    : t("admin.music.type.special")}
                </StatusBadge>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
                Info
              </h2>
              <div className="mt-3 grid gap-2 text-sm">
                <p>
                  <span className="text-[var(--muted)]">Dibuat: </span>
                  {formatDate(schedule.createdAt)}
                </p>
                <p>
                  <span className="text-[var(--muted)]">Diperbarui: </span>
                  {formatDate(schedule.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="card flex flex-wrap items-center gap-3 p-5">
          <Button href={`/admin/live-music/${schedule.id}/edit`} size="sm" variant="primary">
            {t("admin.music.edit")}
          </Button>
          {schedule.status === "SCHEDULED" ? (
            <>
              <form action={finishSchedule.bind(null, schedule.id)}>
                <Button size="sm" type="submit" variant="secondary">
                  {t("admin.music.finish")}
                </Button>
              </form>
              <form action={cancelSchedule.bind(null, schedule.id)}>
                <Button size="sm" type="submit" variant="danger">
                  {t("admin.music.cancel")}
                </Button>
              </form>
            </>
          ) : (
            <form action={restoreSchedule.bind(null, schedule.id)}>
              <Button size="sm" type="submit" variant="secondary">
                {t("admin.music.restore")}
              </Button>
            </form>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
