import Image from "next/image";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { formatText, t } from "@/lib/i18n";
import { getMenuPricing } from "@/lib/menu";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  await requirePublicPanel("menu");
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
            <Stagger className="public-grid-three grid gap-5">
              {c.items.map((m) => (
                <StaggerItem key={m.id}>
                  <HoverLift>
                    <article
                      className={
                        m.discountPercent > 0
                          ? "card relative h-full overflow-hidden border-[color-mix(in_srgb,#dc2626_34%,var(--line))] shadow-[0_24px_70px_rgba(153,27,27,0.14)]"
                          : "card h-full overflow-hidden"
                      }
                    >
                      {m.discountPercent > 0 ? (
                        <span className="absolute top-4 right-4 z-10 rounded-full bg-[#991b1b] px-3 py-1.5 text-xs font-black text-white shadow-[0_14px_30px_rgba(153,27,27,0.28)]">
                          {formatText("menu.discountBadge", { value: String(m.discountPercent) })}
                        </span>
                      ) : null}
                      <div className="relative h-56">
                        {m.imageUrl && (
                          <Image src={m.imageUrl} alt={m.name} fill className="object-cover" />
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="text-xl font-black">{m.name}</h3>
                          <MenuPrice price={m.price} discountPercent={m.discountPercent} />
                        </div>
                        <p className="subtle mt-2">{m.description}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {m.isBestSeller && (
                            <span className="bg-accent/15 text-primary inline-flex rounded-lg px-3 py-1 text-xs font-black">
                              {t("menu.bestSeller")}
                            </span>
                          )}
                          {m.isPromo && (
                            <span className="inline-flex rounded-lg bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
                              {t("menu.promo")}
                            </span>
                          )}
                        </div>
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

function MenuPrice({
  price,
  discountPercent,
}: {
  price: { toString(): string };
  discountPercent: number;
}) {
  const pricing = getMenuPricing(price, discountPercent);

  if (!pricing.hasDiscount) {
    return <b>{formatPrice(price.toString())}</b>;
  }

  return (
    <div className="shrink-0 text-right">
      <b className="block text-lg text-[#991b1b]">{formatPrice(String(pricing.finalPrice))}</b>
      <span className="subtle text-xs font-bold line-through">{formatPrice(price.toString())}</span>
    </div>
  );
}
