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
      <section className="container-page grid gap-12 pb-12">
        {cats.map((c) => (
          <Reveal key={c.id}>
            <div className="mb-5 flex items-center gap-3">
              <h2 className="text-2xl font-bold sm:text-3xl">{c.name}</h2>
              <div className="h-px flex-1 bg-[var(--line)]" />
            </div>
            <Stagger className="public-grid-three grid gap-4 sm:gap-5">
              {c.items.map((m) => (
                <StaggerItem key={m.id}>
                  <HoverLift>
                    <article
                      className={
                        m.discountPercent > 0
                          ? "card-premium group relative h-full border-[color-mix(in_srgb,#b91c1c_20%,var(--line))]"
                          : "card-premium group h-full"
                      }
                    >
                      {m.discountPercent > 0 ? (
                        <span className="absolute top-3 right-3 z-10 rounded-full bg-gradient-to-r from-red-700 to-red-600 px-2.5 py-1 text-[10px] font-bold text-white">
                          {formatText("menu.discountBadge", { value: String(m.discountPercent) })}
                        </span>
                      ) : null}
                      <div className="relative h-44 overflow-hidden sm:h-48">
                        {m.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt={m.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            src={m.imageUrl}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                      </div>
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-base font-bold">{m.name}</h3>
                          <MenuPrice price={m.price} discountPercent={m.discountPercent} />
                        </div>
                        <p className="subtle mt-1.5 text-sm leading-relaxed">{m.description}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {m.isBestSeller && (
                            <span className="badge-gold text-[9px]">
                              {t("menu.bestSeller")}
                            </span>
                          )}
                          {m.isPromo && (
                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[9px] font-bold text-emerald-700">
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
      <b className="block text-lg text-[var(--danger-ink)]">
        {formatPrice(String(pricing.finalPrice))}
      </b>
      <span className="subtle text-xs font-bold line-through">{formatPrice(price.toString())}</span>
    </div>
  );
}
