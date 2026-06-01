import { MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { Button } from "@/components/ui/Button";

export default async function Page() {
  await requirePublicPanel("contact");
  const c = await db.contactInfo.findFirst();
  const admins = await db.adminContact.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero eyebrow={t("contact.eyebrow")} title={t("contact.title")} />
      <Stagger className="container-page public-grid-two grid gap-4 pb-12 sm:gap-5">
        <StaggerItem>
          <HoverLift className="h-full">
            <div className="card-premium h-full p-6 sm:p-7">
              <h2 className="text-2xl font-bold">{t("contact.location")}</h2>
              <p className="subtle mt-2 text-sm">{c?.address}</p>
              <div className="mt-4 grid gap-1.5 text-sm">
                <p>
                  <b>{t("contact.whatsapp")}:</b> {c?.whatsapp}
                </p>
                <p>
                  <b>{t("contact.email")}:</b> {c?.email}
                </p>
                <p>
                  <b>{t("contact.opening")}:</b> {c?.openingHours}
                </p>
              </div>
              {c?.googleMapsUrl && (
                <Button
                  href={c.googleMapsUrl}
                  target="_blank"
                  className="mt-6"
                  variant="primary"
                  prefix={<MapPin className="h-4 w-4" />}
                >
                  {t("contact.openMaps")}
                </Button>
              )}
            </div>
          </HoverLift>
        </StaggerItem>
        <StaggerItem>
          <HoverLift className="h-full">
            <div className="card-premium h-full p-6 sm:p-7">
              <h2 className="text-2xl font-bold">{t("contact.admins")}</h2>
              {admins.length ? (
                admins.map((a) => (
                  <div key={a.id} className="border-line mt-4 border-t pt-4">
                    <b>{a.name}</b>
                    <p className="subtle">
                      {[a.role, a.whatsapp, a.email].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                ))
              ) : (
                <p className="subtle mt-3">{t("contact.emptyAdmins")}</p>
              )}
            </div>
          </HoverLift>
        </StaggerItem>
      </Stagger>
    </>
  );
}
