import Image from "next/image";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { HomeMenuPrice } from "./HomeMenuPrice";
import { isPanelEnabled } from "./helpers";

export function FeaturedMenuWidget({
  data,
  templateKey,
}: {
  data: HomeWidgetData;
  templateKey?: string;
}) {
  if (!isPanelEnabled(data, "menu")) return null;

  if (templateKey === "spotlight") {
    const [featured, ...items] = data.menu;

    return (
      <RevealSection className="container-page page-section">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-accent mb-2 text-xs font-bold tracking-[0.18em] uppercase">
              {t("home.eyebrow")}
            </p>
            <h2 className="section-title">{t("home.menuTitle")}</h2>
          </div>
          <Button href="/menu" size="md" variant="secondary">
            {t("home.allMenu")}
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          {featured ? (
            <HoverLift>
              <div className="card-premium group grid min-h-80 overflow-hidden sm:grid-cols-[0.95fr_1fr]">
                <div className="relative min-h-64">
                  {featured.discountPercent > 0 ? (
                    <span className="absolute top-3 right-3 z-10 rounded-full bg-gradient-to-r from-red-700 to-red-600 px-2.5 py-1 text-xs font-black text-white">
                      -{featured.discountPercent}%
                    </span>
                  ) : null}
                  {featured.imageUrl ? (
                    <Image
                      alt={featured.name}
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      fill
                      src={featured.imageUrl}
                    />
                  ) : null}
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-7">
                  <p className="text-accent text-xs font-black tracking-[0.18em] uppercase">
                    {featured.category.name}
                  </p>
                  <h3 className="mt-3 text-2xl font-black sm:text-3xl">{featured.name}</h3>
                  <HomeMenuPrice
                    price={featured.price}
                    discountPercent={featured.discountPercent}
                  />
                </div>
              </div>
            </HoverLift>
          ) : null}

          <div className="grid gap-3">
            {items.slice(0, 4).map((item) => (
              <div
                className="border-line flex items-center gap-3 rounded-xl border bg-white p-3"
                key={item.id}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[var(--surface)]">
                  {item.imageUrl ? (
                    <Image alt={item.name} className="object-cover" fill src={item.imageUrl} />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-accent text-[10px] font-black tracking-wide uppercase">
                    {item.category.name}
                  </p>
                  <h3 className="truncate text-sm font-black">{item.name}</h3>
                  <HomeMenuPrice price={item.price} discountPercent={item.discountPercent} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>
    );
  }

  return (
    <RevealSection className="container-page page-section">
      <div className="mb-8 text-center">
        <p className="text-accent mb-2 text-xs font-bold tracking-[0.18em] uppercase">
          {t("home.eyebrow")}
        </p>
        <h2 className="section-title">{t("home.menuTitle")}</h2>
        <div className="section-divider mt-4" />
      </div>
      <Stagger className="public-grid-five grid gap-4">
        {data.menu.map((item) => (
          <StaggerItem key={item.id}>
            <HoverLift>
              <div className="card-premium group h-full">
                <div className="relative h-36 overflow-hidden sm:h-40">
                  {item.discountPercent > 0 ? (
                    <span className="absolute top-2.5 right-2.5 z-10 rounded-full bg-gradient-to-r from-red-700 to-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      -{item.discountPercent}%
                    </span>
                  ) : null}
                  {item.imageUrl ? (
                    <Image
                      alt={item.name}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      fill
                      src={item.imageUrl}
                    />
                  ) : null}
                </div>
                <div className="p-3.5 sm:p-4">
                  <p className="text-accent text-[10px] font-bold tracking-wide uppercase">
                    {item.category.name}
                  </p>
                  <h3 className="mt-1 text-sm font-bold">{item.name}</h3>
                  <HomeMenuPrice price={item.price} discountPercent={item.discountPercent} />
                </div>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
      <div className="mt-8 text-center">
        <Button href="/menu" size="md" variant="secondary">
          {t("home.allMenu")}
        </Button>
      </div>
    </RevealSection>
  );
}
