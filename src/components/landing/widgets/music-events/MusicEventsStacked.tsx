import { Calendar, Music } from "lucide-react";
import { RevealSection } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled, weekdayLabel } from "../helpers";

export function MusicEventsStacked({ data }: { data: HomeWidgetData }) {
  const musicEnabled = isPanelEnabled(data, "liveMusic");
  const eventsEnabled = isPanelEnabled(data, "events");

  if (!musicEnabled && !eventsEnabled) return null;

  return (
    <RevealSection className="container-page page-section">
      <div className="border-line overflow-hidden rounded-xl border bg-[var(--card)]">
        {musicEnabled ? (
          <div className="border-line grid gap-4 border-b p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))] text-[var(--accent)]">
              <Music className="h-5 w-5" />
            </span>
            <div>
              <p className="text-accent text-xs font-black tracking-[0.18em] uppercase">
                {t("home.tonight")}
              </p>
              <h2 className="mt-1 text-2xl font-black">
                {data.music?.performerName ?? t("home.musicFallback")}
              </h2>
              <p className="subtle mt-1 text-sm">
                {data.music
                  ? `${
                      data.music.scheduleType === "SPECIAL" && data.music.scheduleDate
                        ? formatDate(data.music.scheduleDate)
                        : weekdayLabel(data.music.weekday)
                    } · ${data.music.startTime}`
                  : t("home.scheduleFallback")}
              </p>
            </div>
            <Button href="/live-music" size="md" variant="primary">
              {t("home.seeMusic")}
            </Button>
          </div>
        ) : null}

        {eventsEnabled ? (
          <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--gold)_14%,var(--card))] text-[var(--accent)]">
              <Calendar className="h-5 w-5" />
            </span>
            <div>
              <p className="text-accent text-xs font-black tracking-[0.18em] uppercase">
                {t("home.upcomingEvent")}
              </p>
              <h2 className="mt-1 text-2xl font-black">
                {data.event?.title ?? t("home.eventFallback")}
              </h2>
              <p className="subtle mt-1 text-sm">
                {data.event
                  ? `${formatDate(data.event.eventDate)} · ${
                      data.event.location ?? t("meta.title")
                    }`
                  : t("home.eventEmpty")}
              </p>
            </div>
            <Button
              href={data.event ? `/events/${data.event.slug}` : "/events"}
              size="md"
              variant="primary"
            >
              {t("home.seeEvents")}
            </Button>
          </div>
        ) : null}
      </div>
    </RevealSection>
  );
}
