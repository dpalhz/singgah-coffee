import { Fragment } from "react";
import { renderHomeWidget } from "@/components/landing/HomeWidgets";
import { getLandingPageData } from "@/lib/landing-page-data";

export default async function Home() {
  const { data, renderWidgets } = await getLandingPageData();

  return (
    <>
      {renderWidgets.map((widget) => (
        <Fragment key={widget.key}>{renderHomeWidget(widget, data)}</Fragment>
      ))}
    </>
  );
}
