import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { ReservationForm } from "@/components/site/ReservationForm";

export default async function Page() {
  const rooms = await db.room.findMany({
    where: { isAvailable: true },
    select: { id: true, name: true },
    orderBy: { createdAt: "asc" },
  });
  return (
    <>
      <PageHero
        eyebrow={t("reservation.eyebrow")}
        title={t("reservation.title")}
        description={t("reservation.description")}
      />
      <Stagger className="container-page grid gap-8 md:grid-cols-[1fr_.8fr]">
        <StaggerItem>
          <ReservationForm rooms={rooms} />
        </StaggerItem>
        <StaggerItem>
          <aside className="card h-fit p-8">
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
