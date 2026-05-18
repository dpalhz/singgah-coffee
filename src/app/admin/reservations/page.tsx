import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, Th, Td } from "@/components/admin/DataTable";
import { Reveal } from "@/components/motion/Motion";
import { db } from "@/lib/db";
import { formatDate, waLink } from "@/lib/format";
import { formatText, reservationTypeLabel, statusLabel, t } from "@/lib/i18n";
import { updateStatus } from "./actions";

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
                    <a
                      className="btn-secondary text-xs"
                      target="_blank"
                      href={waLink(
                        r.customerPhone,
                        formatText("admin.reservations.waMessage", { name: r.customerName }),
                      )}
                    >
                      WA
                    </a>
                    <form action={updateStatus.bind(null, r.id, "CONFIRMED")}>
                      <button className="btn-secondary text-xs">
                        {t("admin.reservations.confirm")}
                      </button>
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
