import type { HomeWidgetData } from "@/lib/landing-page-data";
import type { LandingWidgetConfig } from "@/lib/landing-widgets";
import { CategoryBarWidget } from "./widgets/CategoryBarWidget";
import { FeedbackWidget } from "./widgets/FeedbackWidget";
import { FeaturedMenuWidget } from "./widgets/FeaturedMenuWidget";
import { GalleryWidget } from "./widgets/GalleryWidget";
import { HeroWidget } from "./widgets/HeroWidget";
import { HighlightsWidget } from "./widgets/HighlightsWidget";
import { MusicEventsWidget } from "./widgets/MusicEventsWidget";
import { ReserveCtaWidget } from "./widgets/ReserveCtaWidget";

export function renderHomeWidget(
  widget: LandingWidgetConfig,
  data: HomeWidgetData,
  templateKey = widget.templateKey,
) {
  switch (widget.key) {
    case "hero":
      return <HeroWidget data={data} templateKey={templateKey} />;
    case "categoryBar":
      return <CategoryBarWidget data={data} templateKey={templateKey} />;
    case "highlights":
      return <HighlightsWidget data={data} templateKey={templateKey} />;
    case "featuredMenu":
      return <FeaturedMenuWidget data={data} templateKey={templateKey} />;
    case "musicEvents":
      return <MusicEventsWidget data={data} templateKey={templateKey} />;
    case "gallery":
      return <GalleryWidget data={data} templateKey={templateKey} />;
    case "feedback":
      return <FeedbackWidget data={data} templateKey={templateKey} />;
    case "reserveCta":
      return <ReserveCtaWidget data={data} templateKey={templateKey} />;
    default:
      return null;
  }
}
