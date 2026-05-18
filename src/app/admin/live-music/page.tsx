import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, Th, Td } from "@/components/admin/DataTable";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { statusLabel, t } from "@/lib/i18n";
import { createSchedule, cancelSchedule } from "./actions";

export default async function Page() {
  const data = await db.liveMusicSchedule.findMany({ orderBy: { scheduleDate: "asc" } });
  return (
    <AdminShell title={t("admin.music.title")}>
      <Stagger className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <StaggerItem>
          <form action={createSchedule} className="card grid gap-3 p-6">
            <h2 className="text-xl font-black">{t("admin.music.add")}</h2>
            <input
              className="input"
              name="performerName"
              placeholder={t("admin.music.performer")}
            />
            <input className="input" name="genre" placeholder={t("admin.music.genre")} />
            <input className="input" name="posterUrl" placeholder={t("admin.events.posterUrl")} />
            <input className="input" name="scheduleDate" type="date" />
            <input className="input" name="startTime" placeholder="20:00" />
            <input className="input" name="endTime" placeholder="23:00" />
            <button className="btn-primary">{t("common.create")}</button>
          </form>
        </StaggerItem>
        <StaggerItem>
          <DataTable>
            <thead>
              <tr>
                <Th>{t("table.performer")}</Th>
                <Th>{t("table.date")}</Th>
                <Th>{t("table.status")}</Th>
                <Th>{t("table.action")}</Th>
              </tr>
            </thead>
            <tbody>
              {data.map((x) => (
                <tr key={x.id}>
                  <Td>
                    <b>{x.performerName}</b>
                    <p className="subtle">{x.genre}</p>
                  </Td>
                  <Td>
                    {formatDate(x.scheduleDate)} {x.startTime}
                  </Td>
                  <Td>{statusLabel(x.status)}</Td>
                  <Td>
                    <form action={cancelSchedule.bind(null, x.id)}>
                      <button className="btn-secondary text-xs">{t("admin.music.cancel")}</button>
                    </form>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
