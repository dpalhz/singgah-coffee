import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "../helpers";

export function HeroClassic({ data }: { data: HomeWidgetData }) {
  const hero = data.slides[0];
  const menuEnabled = isPanelEnabled(data, "menu");
  const reservationEnabled = isPanelEnabled(data, "reservation");

  return (
    <section className="public-hero-section flex items-center">
      <div className="hero-content container-page public-hero-grid grid w-full items-center py-12 sm:py-16 lg:py-20">
        <div>
          <span className="badge-gold mb-5 inline-block">{t("home.eyebrow")}</span>
          <h1 className="text-3xl leading-[1.12] font-black text-white sm:text-4xl lg:text-6xl">
            {hero?.title ?? t("home.title")}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-white/65 sm:max-w-lg">
            {hero?.subtitle ?? t("home.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            {menuEnabled ? (
              <Button
                className="!border-[#e8a84c] !bg-[#e8a84c] font-bold !text-[#1c1210] shadow-[0_4px_20px_rgba(232,168,76,0.4)] hover:!bg-[#f0b860] hover:shadow-[0_6px_28px_rgba(232,168,76,0.5)]"
                href="/menu"
                size="lg"
                variant="primary"
              >
                {t("home.cta.menu")}
              </Button>
            ) : null}
            {reservationEnabled ? (
              <Button
                className="!border-[#f0c071] !bg-[#f0c071] font-bold !text-[#1c1210] shadow-[0_12px_32px_rgba(240,192,113,0.25)] hover:!bg-[#ffd58e]"
                href="/reservation"
                size="lg"
                variant="secondary"
              >
                {t("home.reserveWa")}
              </Button>
            ) : null}
          </div>
        </div>
        <div className="relative h-[320px] sm:h-[400px] lg:h-[480px]">
          <div className="absolute inset-0 overflow-hidden rounded-xl border border-white/8 shadow-[0_24px_64px_rgba(0,0,0,0.35)]">
            <Image
              alt={t("meta.title")}
              className="object-cover"
              fill
              priority
              src={
                hero?.imageUrl ??
                "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80"
              }
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
