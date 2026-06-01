import { MapPin } from "lucide-react";
import { RevealSection } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "../helpers";

export function ReserveCtaSplit({ data }: { data: HomeWidgetData }) {
  const reservationEnabled = isPanelEnabled(data, "reservation");
  const contactEnabled = isPanelEnabled(data, "contact");

  if (!reservationEnabled && !contactEnabled) return null;

  return (
    <RevealSection className="container-page pt-6 pb-16">
      <div className="border-line grid overflow-hidden rounded-xl border bg-[var(--card)] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-[var(--primary-strong)] p-7 text-[var(--primary-foreground)] sm:p-9">
          <p className="text-xs font-black tracking-[0.18em] text-[var(--accent-warm)] uppercase">
            {t("home.ready")}
          </p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">{t("home.title")}</h2>
          <p className="mt-4 text-sm leading-7 opacity-70">
            {data.contact?.address ?? t("home.findUs")}
          </p>
        </div>
        <div className="grid content-center gap-4 p-7 sm:p-9">
          <p className="subtle text-sm leading-7">{t("home.ambienceText")}</p>
          <div className="flex flex-wrap gap-3">
            {reservationEnabled ? (
              <Button href="/reservation" size="lg" variant="primary">
                {t("home.reserveWa")}
              </Button>
            ) : null}
            {contactEnabled ? (
              <Button
                href="/contact"
                prefix={<MapPin className="h-4 w-4" />}
                size="lg"
                variant="secondary"
              >
                Lokasi & Kontak
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
