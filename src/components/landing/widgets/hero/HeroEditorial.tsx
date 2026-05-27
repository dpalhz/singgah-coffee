import Image from "next/image";
import { CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "../helpers";

export function HeroEditorial({ data }: { data: HomeWidgetData }) {
  const hero = data.slides[0];
  const menuEnabled = isPanelEnabled(data, "menu");
  const reservationEnabled = isPanelEnabled(data, "reservation");

  return (
    <section className="relative flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden bg-[#16110e] text-white">
      <Image
        alt={t("meta.title")}
        className="object-cover"
        fill
        priority
        src={
          hero?.imageUrl ??
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1600&q=80"
        }
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,17,14,0.9),rgba(22,17,14,0.42)_48%,rgba(22,17,14,0.7)),linear-gradient(0deg,rgba(22,17,14,0.88),rgba(22,17,14,0.05)_55%)]" />

      <div className="container-page relative z-10 grid w-full gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(18rem,0.42fr)] lg:items-end lg:py-20">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-black tracking-[0.18em] text-[#f0c071] uppercase backdrop-blur">
            {t("home.eyebrow")}
          </span>
          <h1 className="mt-6 text-4xl leading-[1.02] font-black sm:text-6xl lg:text-7xl">
            {hero?.title ?? t("home.title")}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-white/72 sm:text-lg">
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
                className="!border-[#e8a84c] !bg-[#e8a84c]/10 font-bold !text-[#e8a84c] hover:!bg-[#e8a84c] hover:!text-[#1c1210]"
                href="/reservation"
                size="lg"
                variant="secondary"
              >
                {t("home.reserveWa")}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-white/15 bg-white/10 p-4 text-sm font-bold text-white/82 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-1">
          <div className="flex items-center gap-3 rounded-lg bg-black/18 p-3">
            <MapPin className="h-4 w-4 text-[#f0c071]" />
            <span>{data.contact?.address ?? t("home.findUs")}</span>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-black/18 p-3">
            <CalendarDays className="h-4 w-4 text-[#f0c071]" />
            <span>{data.event?.title ?? t("home.eventFallback")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
