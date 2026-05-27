import Image from "next/image";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "./helpers";

export function GalleryWidget({
  data,
  templateKey,
}: {
  data: HomeWidgetData;
  templateKey?: string;
}) {
  if (!isPanelEnabled(data, "gallery")) return null;

  if (templateKey === "mosaic") {
    return (
      <RevealSection className="container-page page-section pt-0">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-accent mb-2 text-xs font-bold tracking-[0.18em] uppercase">
              Gallery
            </p>
            <h2 className="section-title">{t("home.ambience")}</h2>
          </div>
          <p className="subtle max-w-sm text-sm">{t("home.ambienceText")}</p>
        </div>
        <div className="grid min-h-[26rem] gap-4 md:grid-cols-[1.2fr_0.8fr]">
          {data.gallery[0] ? (
            <MosaicImage className="min-h-80" item={data.gallery[0]} large />
          ) : null}
          <div className="grid gap-4">
            {data.gallery.slice(1, 3).map((item) => (
              <MosaicImage className="min-h-48" item={item} key={item.id} />
            ))}
          </div>
        </div>
      </RevealSection>
    );
  }

  return (
    <RevealSection className="container-page page-section pt-0">
      <div className="mb-8 text-center">
        <p className="text-accent mb-2 text-xs font-bold tracking-[0.18em] uppercase">Gallery</p>
        <h2 className="section-title">{t("home.ambience")}</h2>
        <p className="subtle mx-auto mt-3 max-w-md text-sm">{t("home.ambienceText")}</p>
        <div className="section-divider mt-4" />
      </div>
      <Stagger className="public-grid-three grid gap-4 sm:gap-5">
        {data.gallery.map((item) => (
          <StaggerItem key={item.id}>
            <HoverLift>
              <div className="card-premium group relative h-64 overflow-hidden sm:h-72">
                {item.imageUrl ? (
                  <Image
                    alt={item.title}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    fill
                    src={item.imageUrl}
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-sm font-bold">{item.title}</p>
                </div>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </RevealSection>
  );
}

function MosaicImage({
  className,
  item,
  large,
}: {
  className?: string;
  item: HomeWidgetData["gallery"][number];
  large?: boolean;
}) {
  return (
    <div className={`card-premium group relative overflow-hidden ${className ?? ""}`}>
      {item.imageUrl ? (
        <Image
          alt={item.title}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          fill
          src={item.imageUrl}
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <p className={large ? "text-xl font-black" : "text-sm font-bold"}>{item.title}</p>
      </div>
    </div>
  );
}
