import { AdminShell } from "@/components/admin/AdminShell";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";

export default async function Dashboard() {
  const [menu, soldout, music, events, res, promos] = await Promise.all([
    db.menuItem.count(),
    db.menuItem.count({ where: { isAvailable: false } }),
    db.liveMusicSchedule.count({ where: { status: "SCHEDULED" } }),
    db.event.count({ where: { status: "UPCOMING" } }),
    db.reservationRequest.count({ where: { status: "NEW" } }),
    db.promo.count({ where: { isActive: true } }),
  ]);
  const cards = [
    [t("admin.dashboard.menuItems"), menu],
    [t("admin.dashboard.soldOut"), soldout],
    [t("admin.dashboard.upcomingMusic"), music],
    [t("admin.dashboard.upcomingEvents"), events],
    [t("admin.dashboard.newReservations"), res],
    [t("admin.dashboard.activePromos"), promos],
  ];
  return (
    <AdminShell title={t("admin.dashboard.title")}>
      <Stagger className="grid gap-5 md:grid-cols-3">
        {cards.map(([l, v]) => (
          <StaggerItem key={l}>
            <HoverLift>
              <div className="card p-6">
                <p className="subtle font-bold">{l}</p>
                <h2 className="mt-3 text-5xl font-black">{v}</h2>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </AdminShell>
  );
}
