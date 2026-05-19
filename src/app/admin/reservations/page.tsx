import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, Th, Td } from "@/components/admin/DataTable";
import { Reveal } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { formatDate, waLink } from "@/lib/format";
import { formatText, reservationTypeLabel, statusLabel, t } from "@/lib/i18n";
import { deleteReservation, updateStatus } from "./actions";

export default async function Page() {
  const data = await db.reservationRequest.findMany({
    include: { room: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <AdminShell title={t("admin.reservations.title")}>
      <Reveal>
        <DataTable>
          <thead>
            <tr>
              <Th>{t("admin.reservations.customer")}</Th>
              <Th>{t("table.date")}</Th>
              <Th>{t("admin.reservations.type")}</Th>
              <Th>{t("table.status")}</Th>
              <Th>{t("table.action")}</Th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <Td>
                  <b>{r.customerName}</b>
                  <p className="subtle">{r.customerPhone}</p>
                </Td>
                <Td>
                  {formatDate(r.reservationDate)} {r.reservationTime}
                </Td>
                <Td>
                  {reservationTypeLabel(r.reservationType)}
                  <p className="subtle">{r.room?.name}</p>
                </Td>
                <Td>{statusLabel(r.status)}</Td>
                <Td>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      href={waLink(
                        r.customerPhone,
                        formatText("admin.reservations.waMessage", { name: r.customerName }),
                      )}
                      size="sm"
                      target="_blank"
                      variant="secondary"
                    >
                      WA
                    </Button>
                    <form action={updateStatus.bind(null, r.id, "CONFIRMED")}>
                      <Button size="sm" type="submit" variant="secondary">
                        {t("admin.reservations.confirm")}
                      </Button>
                    </form>
                    <form action={deleteReservation.bind(null, r.id)}>
                      <Button size="sm" type="submit" variant="danger">
                        {t("common.delete")}
                      </Button>
                    </form>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Reveal>
    </AdminShell>
  );
}
