import Image from "next/image";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "../helpers";

export function GalleryDefault({ data }: { data: HomeWidgetData }) {
  if (!isPanelEnabled(data, "gallery")) return null;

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
