import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { ReservationForm } from "@/components/site/ReservationForm";

export default async function Page() {
  await requirePublicPanel("reservation");
  const rooms = await db.room.findMany({
    where: { isAvailable: true },
    select: {
      id: true,
      name: true,
      description: true,
      capacity: true,
      facilities: true,
      imageUrl: true,
      minimumOrder: true,
      allowShared: true,
      allowPrivate: true,
    },
    orderBy: { createdAt: "asc" },
  });
  const reservationRooms = rooms.map((room) => ({
    ...room,
    minimumOrder: room.minimumOrder ? Number(room.minimumOrder) : null,
  }));

  return (
    <>
      <PageHero
        eyebrow={t("reservation.eyebrow")}
        title={t("reservation.title")}
        description={t("reservation.description")}
      />
      <Stagger className="container-page public-split grid gap-5 sm:gap-6 pb-12">
        <StaggerItem>
          <ReservationForm
            rooms={reservationRooms}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </StaggerItem>
        <StaggerItem>
          <aside className="card-premium h-fit p-6 sm:p-7">
            <h2 className="text-3xl font-black">{t("reservation.how")}</h2>
            <ol className="subtle mt-5 grid gap-4 leading-7">
              <li>{t("reservation.step1")}</li>
              <li>{t("reservation.step2")}</li>
              <li>{t("reservation.step3")}</li>
              <li>{t("reservation.step4")}</li>
            </ol>
          </aside>
        </StaggerItem>
      </Stagger>
    </>
  );
}
