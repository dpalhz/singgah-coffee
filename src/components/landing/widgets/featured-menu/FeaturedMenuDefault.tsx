import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { HomeMenuPrice } from "../HomeMenuPrice";
import { isPanelEnabled } from "../helpers";

export function FeaturedMenuDefault({ data }: { data: HomeWidgetData }) {
  if (!isPanelEnabled(data, "menu")) return null;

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
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
