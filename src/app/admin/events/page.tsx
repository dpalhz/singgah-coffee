import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, Th, Td } from "@/components/admin/DataTable";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { createEvent } from "./actions";

export default async function Page() {
  const data = await db.event.findMany({ orderBy: { eventDate: "asc" } });
  return (
    <AdminShell title={t("admin.events.title")}>
      <Stagger className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <StaggerItem>
          <form action={createEvent} className="card grid gap-3 p-6">
            <h2 className="text-xl font-black">{t("admin.events.add")}</h2>
            <input className="input" name="title" placeholder={t("admin.events.eventTitle")} />
            <textarea className="input" name="description" placeholder={t("common.description")} />
            <input className="input" name="posterUrl" placeholder={t("admin.events.posterUrl")} />
            <input className="input" name="eventDate" type="date" />
            <input className="input" name="startTime" placeholder="19:00" />
            <input className="input" name="endTime" placeholder="21:00" />
            <input className="input" name="location" placeholder={t("admin.events.location")} />
            <button className="btn-primary">{t("common.create")}</button>
          </form>
        </StaggerItem>
        <StaggerItem>
          <DataTable>
            <thead>
              <tr>
                <Th>{t("table.event")}</Th>
                <Th>{t("table.date")}</Th>
                <Th>{t("table.status")}</Th>
              </tr>
            </thead>
            <tbody>
              {data.map((x) => (
                <tr key={x.id}>
                  <Td>
                    <b>{x.title}</b>
                    <p className="subtle">{x.location}</p>
                  </Td>
                  <Td>
                    {formatDate(x.eventDate)} {x.startTime}
                  </Td>
                  <Td>{statusLabel(x.status)}</Td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
