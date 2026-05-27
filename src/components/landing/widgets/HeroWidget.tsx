import type { HomeWidgetData } from "@/lib/landing-page-data";
import { HeroClassic } from "./hero/HeroClassic";
import { HeroEditorial } from "./hero/HeroEditorial";

export function HeroWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "editorial":
      return <HeroEditorial data={data} />;
    case "classic":
    default:
      return <HeroClassic data={data} />;
  }
}
