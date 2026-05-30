import type { HomeWidgetData } from "@/lib/landing-page-data";
import { HighlightsDefault } from "./highlights/HighlightsDefault";
import { HighlightsNumbered } from "./highlights/HighlightsNumbered";

export function HighlightsWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "numbered":
      return <HighlightsNumbered data={data} />;
    case "default":
    default:
      return <HighlightsDefault data={data} />;
  }
}
