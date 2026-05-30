import type { HomeWidgetData } from "@/lib/landing-page-data";
import { ReserveCtaDefault } from "./reserve-cta/ReserveCtaDefault";
import { ReserveCtaSplit } from "./reserve-cta/ReserveCtaSplit";

export function ReserveCtaWidget({ data, templateKey }: { data: HomeWidgetData; templateKey?: string }) {
  switch (templateKey) {
    case "split":
      return <ReserveCtaSplit data={data} />;
    case "default":
    default:
      return <ReserveCtaDefault data={data} />;
  }
}
