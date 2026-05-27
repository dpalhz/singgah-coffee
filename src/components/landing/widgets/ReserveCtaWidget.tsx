import { MapPin } from "lucide-react";
import { RevealSection } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "./helpers";

export function ReserveCtaWidget({
  data,
  templateKey,
}: {
  data: HomeWidgetData;
  templateKey?: string;
}) {
  const reservationEnabled = isPanelEnabled(data, "reservation");
  const contactEnabled = isPanelEnabled(data, "contact");

  if (!reservationEnabled && !contactEnabled) return null;

  if (templateKey === "split") {
    return (
      <RevealSection className="container-page pt-6 pb-16">
        <div className="border-line grid overflow-hidden rounded-xl border bg-white lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-[var(--primary)] p-7 text-white sm:p-9">
            <p className="text-xs font-black tracking-[0.18em] text-[#e8a84c] uppercase">
              {t("home.ready")}
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">{t("home.title")}</h2>
            <p className="mt-4 text-sm leading-7 text-white/65">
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
                className="!border-[var(--accent)] !bg-[var(--accent)] font-semibold !text-white shadow-[var(--accent)]/30 shadow-lg hover:!bg-[#d4882f] hover:shadow-xl"
                href="/reservation"
                size="lg"
                variant="primary"
              >
                {t("home.reserveWa")}
              </Button>
            ) : null}
            {contactEnabled ? (
              <Button
                className="!border-2 !border-white !bg-transparent font-semibold !text-white hover:!bg-white hover:!text-[var(--primary)]"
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
