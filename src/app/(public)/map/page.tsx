import Image from "next/image";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { RevealSection } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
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
      <RevealSection className="container-page">
        <div className="card overflow-hidden p-2 sm:p-3">
          {embedUrl ? (
            <div className="relative">
              <iframe
                title={map?.title ?? t("map.title")}
                src={embedUrl}
                className="h-[420px] w-full rounded-lg md:h-[620px]"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary absolute right-4 bottom-4"
                >
                  {t("map.openGoogleMaps")}
                </a>
              )}
            </div>
          ) : (
            <a
              href={googleMapsUrl || "#"}
              target={googleMapsUrl ? "_blank" : undefined}
              rel={googleMapsUrl ? "noreferrer" : undefined}
              className="relative block h-[420px] overflow-hidden rounded-lg md:h-[620px]"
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
                    <span className="btn-primary mt-6">{t("map.openGoogleMaps")}</span>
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
