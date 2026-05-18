import Image from "next/image";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";
import { HoverLift, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  const cats = await db.menuCategory.findMany({
    where: { isActive: true },
    include: { items: { where: { isAvailable: true }, orderBy: { displayOrder: "asc" } } },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero
        eyebrow={t("menu.eyebrow")}
        title={t("menu.title")}
        description={t("menu.description")}
      />
      <section className="container-page grid gap-12">
        {cats.map((c) => (
          <Reveal key={c.id}>
            <h2 className="mb-5 text-3xl font-black">{c.name}</h2>
            <Stagger className="grid gap-5 md:grid-cols-3">
              {c.items.map((m) => (
                <StaggerItem key={m.id}>
                  <HoverLift>
                    <article className="card h-full overflow-hidden">
                      <div className="relative h-56">
                        {m.imageUrl && (
                          <Image src={m.imageUrl} alt={m.name} fill className="object-cover" />
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="text-xl font-black">{m.name}</h3>
                          <b>{formatPrice(m.price.toString())}</b>
                        </div>
                        <p className="subtle mt-2">{m.description}</p>
                        {m.isBestSeller && (
                          <span className="bg-accent/15 text-primary mt-4 inline-flex rounded-lg px-3 py-1 text-xs font-black">
                            {t("menu.bestSeller")}
                          </span>
                        )}
                      </div>
                    </article>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </Reveal>
        ))}
      </section>
    </>
  );
}
