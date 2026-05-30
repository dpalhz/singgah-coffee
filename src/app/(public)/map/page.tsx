import Image from "next/image";
import { MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { RevealSection } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { Button, buttonVariants } from "@/components/ui/Button";

export default async function Page() {
  await requirePublicPanel("map");
  const [map, contact] = await Promise.all([
    db.mapEmbed.findFirst({ where: { isActive: true } }),
    db.contactInfo.findFirst(),
  ]);
  const embedUrl = map?.embedUrl?.trim();
  const googleMapsUrl = contact?.googleMapsUrl?.trim();

  return (
    <>
      <PageHero
        eyebrow={t("map.eyebrow")}
        title={map?.title ?? t("map.title")}
        description={map?.description ?? t("map.description")}
      />
      <RevealSection className="container-page pb-12">
        <div className="card-premium overflow-hidden p-2 sm:p-3">
          {embedUrl ? (
            <div className="relative">
              <iframe
                title={map?.title ?? t("map.title")}
                src={embedUrl}
                className="public-map-frame w-full rounded-lg"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
              {googleMapsUrl && (
                <Button
                  href={googleMapsUrl}
                  target="_blank"
                  className="absolute right-4 bottom-4"
                  variant="primary"
                  prefix={<MapPin className="h-4 w-4" />}
                >
                  {t("map.openGoogleMaps")}
                </Button>
              )}
            </div>
          ) : (
            <a
              href={googleMapsUrl || "#"}
              target={googleMapsUrl ? "_blank" : undefined}
              rel={googleMapsUrl ? "noreferrer" : undefined}
              className="public-map-frame relative block overflow-hidden rounded-lg"
              aria-disabled={!googleMapsUrl}
            >
              {map?.thumbnailUrl && (
                <Image
                  src={map.thumbnailUrl}
                  alt={t("map.eyebrow")}
                  fill
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 grid place-items-center bg-black/30 text-white">
                <div className="max-w-md px-6 text-center">
                  <h2 className="text-3xl font-black">{t("map.placeholderTitle")}</h2>
                  <p>{t("map.placeholderText")}</p>
                  {googleMapsUrl && (
                    <span className="mt-6 inline-flex">
                      <span className={buttonVariants()}>
                        <MapPin className="h-4 w-4" />
                        {t("map.openGoogleMaps")}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </a>
          )}
        </div>
      </RevealSection>
    </>
  );
}
