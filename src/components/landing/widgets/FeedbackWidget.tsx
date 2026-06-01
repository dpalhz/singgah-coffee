import type { HomeWidgetData } from "@/lib/landing-page-data";
import { FeedbackHorizon } from "./feedback/FeedbackHorizon";
import { FeedbackLedger } from "./feedback/FeedbackLedger";
import { FeedbackSpotlight } from "./feedback/FeedbackSpotlight";

export function FeedbackWidget({
  data,
  templateKey,
}: {
  data: HomeWidgetData;
  templateKey?: string;
}) {
  switch (templateKey) {
    case "ledger":
      return <FeedbackLedger data={data} />;
    case "spotlight":
      return <FeedbackSpotlight data={data} />;
    case "horizon":
    default:
      return <FeedbackHorizon data={data} />;
  }
}
