import type { HomeWidgetData } from "@/lib/landing-page-data";
import { MusicEventsDefault } from "./music-events/MusicEventsDefault";
import { MusicEventsStacked } from "./music-events/MusicEventsStacked";

export function MusicEventsWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "stacked":
      return <MusicEventsStacked data={data} />;
    case "default":
    default:
      return <MusicEventsDefault data={data} />;
  }
}
