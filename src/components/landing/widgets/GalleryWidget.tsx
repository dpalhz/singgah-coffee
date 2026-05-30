import type { HomeWidgetData } from "@/lib/landing-page-data";
import { GalleryDefault } from "./gallery/GalleryDefault";
import { GalleryMosaic } from "./gallery/GalleryMosaic";

export function GalleryWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "mosaic":
      return <GalleryMosaic data={data} />;
    case "default":
    default:
      return <GalleryDefault data={data} />;
  }
}
