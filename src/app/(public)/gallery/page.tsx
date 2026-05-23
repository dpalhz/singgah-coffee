import Image from "next/image";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  const data = await db.galleryItem.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero eyebrow={t("gallery.eyebrow")} title={t("gallery.title")} />
      <Stagger className="container-page public-grid-three grid gap-5">
        {data.map((g) => (
          <StaggerItem key={g.id}>
            <HoverLift>
              <div className="card relative h-80 overflow-hidden">
                {g.imageUrl && (
                  <Image src={g.imageUrl} alt={g.title} fill className="object-cover" />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-5 text-white">
                  <b>{g.title}</b>
                  <p>{g.category}</p>
                </div>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
