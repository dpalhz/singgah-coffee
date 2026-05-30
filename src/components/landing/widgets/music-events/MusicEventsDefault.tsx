import { Calendar, Music } from "lucide-react";
import { HoverLift, RevealSection } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled, weekdayLabel } from "../helpers";

export function MusicEventsDefault({ data }: { data: HomeWidgetData }) {
  const musicEnabled = isPanelEnabled(data, "liveMusic");
  const eventsEnabled = isPanelEnabled(data, "events");

  if (!musicEnabled && !eventsEnabled) return null;

  return (
    <RevealSection className="container-page page-section public-grid-two grid gap-4 sm:gap-5">
      {musicEnabled ? (
        <HoverLift>
          <div className="card-premium relative h-full overflow-hidden p-6 sm:p-7">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-gradient-to-bl from-[color-mix(in_srgb,var(--accent)_6%,transparent)] to-transparent" />
            <p className="text-accent text-xs font-bold tracking-[0.18em] uppercase">
              {t("home.tonight")}
            </p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
              {data.music?.performerName ?? t("home.musicFallback")}
            </h2>
            <p className="subtle mt-3 flex items-center gap-2 text-sm">
              <Music className="text-accent h-3.5 w-3.5" />
              {data.music
                ? `${
                    data.music.scheduleType === "SPECIAL" && data.music.scheduleDate
                      ? formatDate(data.music.scheduleDate)
                      : weekdayLabel(data.music.weekday)
                  } · ${data.music.startTime}`
                : t("home.scheduleFallback")}
            </p>
            <Button className="mt-6" href="/live-music" size="md" variant="primary">
              {t("home.seeMusic")}
            </Button>
          </div>
        </HoverLift>
      ) : null}
      {eventsEnabled ? (
        <HoverLift>
          <div className="card-premium relative h-full overflow-hidden p-6 sm:p-7">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-gradient-to-bl from-[color-mix(in_srgb,var(--gold)_6%,transparent)] to-transparent" />
            <p className="text-accent text-xs font-bold tracking-[0.18em] uppercase">
              {t("home.upcomingEvent")}
            </p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
              {data.event?.title ?? t("home.eventFallback")}
            </h2>
            <p className="subtle mt-3 flex items-center gap-2 text-sm">
              <Calendar className="text-accent h-3.5 w-3.5" />
              {data.event
                ? `${formatDate(data.event.eventDate)} · ${data.event.location ?? t("meta.title")}`
                : t("home.eventEmpty")}
            </p>
            <Button
              className="mt-6"
              href={data.event ? `/events/${data.event.slug}` : "/events"}
              size="md"
              variant="primary"
            >
              {t("home.seeEvents")}
            </Button>
          </div>
        </HoverLift>
      ) : null}
    </RevealSection>
  );
}
