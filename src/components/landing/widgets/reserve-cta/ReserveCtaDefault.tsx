import { MapPin } from "lucide-react";
import { RevealSection } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "../helpers";

export function ReserveCtaDefault({ data }: { data: HomeWidgetData }) {
  const reservationEnabled = isPanelEnabled(data, "reservation");
  const contactEnabled = isPanelEnabled(data, "contact");

  if (!reservationEnabled && !contactEnabled) return null;

  return (
    <RevealSection className="container-page pt-6 pb-16">
      <div className="cta-banner text-center text-white">
        <div className="relative z-10 py-4">
          <h2 className="text-2xl font-bold sm:text-3xl">{t("home.ready")}</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/55">
            {data.contact?.address ?? t("home.findUs")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {reservationEnabled ? (
              <Button
                className="!border-[var(--accent)] !bg-[var(--accent)] font-semibold !text-[var(--primary-foreground)] shadow-[var(--accent)]/30 shadow-lg hover:!bg-[var(--accent-warm)] hover:shadow-xl"
                href="/reservation"
                size="lg"
                variant="primary"
              >
                {t("home.reserveWa")}
              </Button>
            ) : null}
            {contactEnabled ? (
              <Button
                className="!border-2 !border-white !bg-transparent font-semibold !text-white hover:!bg-white hover:!text-[var(--dark-brown)]"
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
