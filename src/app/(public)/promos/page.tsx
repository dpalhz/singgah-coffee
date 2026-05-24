import Image from "next/image";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  await requirePublicPanel("promos");
  const data = await db.promo.findMany({ where: { isActive: true } });
  return (
    <>
      <PageHero eyebrow={t("promos.eyebrow")} title={t("promos.title")} />
      <Stagger className="container-page public-grid-three grid gap-5">
        {data.map((p) => (
          <StaggerItem key={p.id}>
            <HoverLift>
              <article className="card h-full overflow-hidden">
                <div className="relative h-56">
                  {p.imageUrl && (
                    <Image src={p.imageUrl} alt={p.title} fill className="object-cover" />
                  )}
                </div>
                <div className="p-6">
                  <h2 className="text-2xl font-black">{p.title}</h2>
                  <p className="subtle mt-3">{p.description}</p>
                </div>
              </article>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
