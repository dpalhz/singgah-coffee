import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { createReservation } from "./actions";

export default async function Page() {
  const rooms = await db.room.findMany({
    where: { isAvailable: true },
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
          <form action={createReservation} className="card grid gap-4 p-6 md:p-8">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="input"
                name="customerName"
                required
                placeholder={t("reservation.name")}
              />
              <input
                className="input"
                name="customerPhone"
                required
                placeholder={t("reservation.phone")}
              />
            </div>
            <select className="input" name="reservationType">
              <option value="Table Booking">{t("reservation.type.table")}</option>
              <option value="Room / Work Space">{t("reservation.type.room")}</option>
              <option value="Private Event">{t("reservation.type.event")}</option>
              <option value="General Inquiry">{t("reservation.type.general")}</option>
            </select>
            <div className="grid gap-4 md:grid-cols-3">
              <input className="input" type="date" name="reservationDate" required />
              <input
                className="input"
                name="reservationTime"
                placeholder={t("reservation.time")}
                required
              />
              <input className="input" type="number" name="peopleCount" min="1" defaultValue="2" />
            </div>
            <select className="input" name="roomId">
              <option value="">{t("reservation.noRoom")}</option>
              {rooms.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <textarea
              className="input min-h-32"
              name="notes"
              placeholder={t("reservation.notes")}
            />
            <button className="btn-primary">{t("reservation.submit")}</button>
          </form>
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
