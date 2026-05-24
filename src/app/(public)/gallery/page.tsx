import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  await requirePublicPanel("gallery");
  const data = await db.galleryItem.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero eyebrow={t("gallery.eyebrow")} title={t("gallery.title")} />
      <Stagger className="container-page public-grid-three grid gap-5">
        {data.length ? (
          data.map((g) => (
            <StaggerItem key={g.id}>
              <HoverLift>
                <div className="card relative h-80 overflow-hidden">
                  {g.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.imageUrl} alt={g.title} className="h-full w-full object-cover" />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-5 text-white">
                    <b>{g.title}</b>
                    {g.category ? <p>{g.category}</p> : null}
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>
          ))
        ) : (
          <StaggerItem>
            <div className="card p-6 text-center">
              <p className="font-black">{t("gallery.empty.title")}</p>
              <p className="subtle mt-2 text-sm">{t("gallery.empty.description")}</p>
            </div>
          </StaggerItem>
        )}
      </Stagger>
    </>
  );
}
