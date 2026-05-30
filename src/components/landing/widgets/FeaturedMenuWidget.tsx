import type { HomeWidgetData } from "@/lib/landing-page-data";
import { FeaturedMenuDefault } from "./featured-menu/FeaturedMenuDefault";
import { FeaturedMenuSpotlight } from "./featured-menu/FeaturedMenuSpotlight";

export function FeaturedMenuWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "spotlight":
      return <FeaturedMenuSpotlight data={data} />;
    case "default":
    default:
      return <FeaturedMenuDefault data={data} />;
  }
}
