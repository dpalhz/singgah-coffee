import type { HomeWidgetData } from "@/lib/landing-page-data";
import { CategoryBarDefault } from "./category-bar/CategoryBarDefault";
import { CategoryBarLinks } from "./category-bar/CategoryBarLinks";

export function CategoryBarWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "links":
      return <CategoryBarLinks data={data} />;
    case "default":
    default:
      return <CategoryBarDefault data={data} />;
  }
}
