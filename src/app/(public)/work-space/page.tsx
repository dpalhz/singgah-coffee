import Image from "next/image";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { Button } from "@/components/ui/Button";

export default async function Page() {
  await requirePublicPanel("workspace");
  const data = await db.room.findMany({ where: { isAvailable: true } });
  return (
    <>
      <PageHero eyebrow={t("workspace.eyebrow")} title={t("workspace.title")} />
      <Stagger className="container-page public-grid-two grid gap-4 sm:gap-5 pb-12">
        {data.map((r) => (
          <StaggerItem key={r.id}>
            <HoverLift>
              <article className="card-premium group h-full">
                <div className="relative h-72 overflow-hidden">
                  {r.imageUrl && (
                    <Image src={r.imageUrl} alt={r.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent" />
                </div>
                <div className="p-6">
                  <h2 className="text-3xl font-black">{r.name}</h2>
                  <p className="subtle mt-3">{r.description}</p>
                  <p className="mt-4 font-bold">
                    {t("workspace.capacity")}: {r.capacity ?? "-"}
                  </p>
                  <p className="subtle mt-1">{r.facilities}</p>
                  <Button className="mt-6" href="/reservation" variant="primary">
                    {t("workspace.reserve")}
                  </Button>
                </div>
              </article>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
