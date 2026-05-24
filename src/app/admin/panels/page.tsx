import { ChevronDown, Eye, EyeOff, Navigation, Settings2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PublicPanelGroupManager } from "@/components/admin/PublicPanelGroupManager";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import { getPublicPanels } from "@/lib/public-panels";
import { updatePublicPanels } from "./actions";

export default async function PublicPanelsAdminPage() {
  const panels = await getPublicPanels();
  const groupOptions = Array.from(
    new Set(["Jelajah", "Bantuan", ...panels.map((panel) => panel.navGroup).filter(Boolean)]),
  );
  const activePanels = panels.filter((panel) => panel.isEnabled).length;
  const navbarPanels = panels.filter((panel) => panel.isEnabled && panel.showInNavbar).length;
  const hiddenPanels = panels.length - activePanels;

  return (
    <AdminShell title={t("admin.panels.title")}>
      <Stagger className="grid gap-4 md:grid-cols-3">
        {[
          { label: t("admin.panels.activePanels"), value: activePanels, icon: Eye },
          { label: t("admin.panels.navbarPanels"), value: navbarPanels, icon: Navigation },
          { label: t("admin.panels.hiddenPanels"), value: hiddenPanels, icon: EyeOff },
        ].map(({ label, value, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,white)] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <form action={updatePublicPanels} className="mt-6 grid gap-6">
        <Stagger className="grid gap-6">
          <StaggerItem>
            <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <h2 className="text-xl font-black">{t("admin.panels.controlTitle")}</h2>
                <p className="subtle mt-2">{t("admin.panels.controlDescription")}</p>
              </div>
              <Button prefix={<Settings2 className="h-4 w-4" />} type="submit" variant="primary">
                {t("admin.panels.save")}
              </Button>
            </section>
          </StaggerItem>

          <StaggerItem>
            <PublicPanelGroupManager groups={groupOptions} />
          </StaggerItem>

          <StaggerItem>
            <section className="grid gap-5">
              {panels.map((panel, index) => (
                <div
                  className="card grid gap-6 p-6 xl:grid-cols-[minmax(0,1fr)_minmax(30rem,42rem)_10rem] xl:items-start"
                  key={panel.key}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black">{panel.label}</h3>
                      <StatusBadge variant={panel.isEnabled ? "success" : "neutral"}>
                        {panel.isEnabled ? t("admin.panels.active") : t("admin.panels.inactive")}
                      </StatusBadge>
                    </div>
                    <p className="subtle mt-2 text-sm">
                      {panel.href} · {panel.navGroup || t("admin.panels.directNav")}
                    </p>
                  </div>

                  <div className="border-line grid gap-5 rounded-xl border bg-[var(--surface)] p-4 md:grid-cols-[minmax(14rem,1fr)_9rem_9rem] md:grid-rows-[auto_auto_auto] md:items-start md:gap-x-5 md:gap-y-2.5">
                    <div className="grid gap-2.5 text-sm font-bold md:contents">
                      <label
                        className="subtle md:col-start-1 md:row-start-1"
                        htmlFor={`panel_group_${panel.key}`}
                      >
                        {t("admin.panels.group")}
                      </label>
                      <input
                        className="border-line bg-page h-11 rounded-xl border px-3 text-sm font-bold outline-none transition focus:border-[var(--accent)] md:col-start-1 md:row-start-2"
                        defaultValue={panel.navGroup}
                        id={`panel_group_${panel.key}`}
                        name={`panel_group_${panel.key}`}
                        placeholder={t("admin.panels.groupPlaceholder")}
                      />
                      <span className="subtle text-xs font-semibold md:col-start-1 md:row-start-3">
                        {t("admin.panels.groupHelp")}
                      </span>
                    </div>

                    <div className="grid gap-2.5 text-sm font-bold md:contents">
                      <label
                        className="subtle md:col-start-2 md:row-start-1"
                        htmlFor={`panel_nav_order_${panel.key}`}
                      >
                        {t("admin.panels.navOrder")}
                      </label>
                      <div className="relative md:col-start-2 md:row-start-2">
                        <select
                          className="border-line bg-page h-11 w-full appearance-none rounded-xl border px-3 pr-10 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
                          defaultValue={String(panel.navGroupOrder || index + 1)}
                          id={`panel_nav_order_${panel.key}`}
                          name={`panel_nav_order_${panel.key}`}
                        >
                          {panels.map((item, orderIndex) => (
                            <option key={item.key} value={orderIndex + 1}>
                              {orderIndex + 1}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                      </div>
                      <span className="hidden md:col-start-2 md:row-start-3 md:block" />
                    </div>

                    <div className="grid gap-2.5 text-sm font-bold md:contents">
                      <label
                        className="subtle md:col-start-3 md:row-start-1"
                        htmlFor={`panel_order_${panel.key}`}
                      >
                        {t("admin.panels.itemOrder")}
                      </label>
                      <div className="relative md:col-start-3 md:row-start-2">
                        <select
                          className="border-line bg-page h-11 w-full appearance-none rounded-xl border px-3 pr-10 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
                          defaultValue={String(panel.displayOrder || index + 1)}
                          id={`panel_order_${panel.key}`}
                          name={`panel_order_${panel.key}`}
                        >
                          {panels.map((item, orderIndex) => (
                            <option key={item.key} value={orderIndex + 1}>
                              {orderIndex + 1}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                      </div>
                      <span className="hidden md:col-start-3 md:row-start-3 md:block" />
                    </div>
                  </div>

                  <div className="border-line grid gap-3 rounded-xl border bg-[var(--surface)] p-4">
                    <label className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-[var(--page)]">
                      <input
                        className="accent-[var(--accent)]"
                        defaultChecked={panel.isEnabled}
                        name={`panel_enabled_${panel.key}`}
                        type="checkbox"
                      />
                      {t("admin.panels.active")}
                    </label>

                    <label className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-[var(--page)]">
                      <input
                        className="accent-[var(--accent)]"
                        defaultChecked={panel.showInNavbar}
                        name={`panel_nav_${panel.key}`}
                        type="checkbox"
                      />
                      {t("admin.panels.showInNav")}
                    </label>
                  </div>
                </div>
              ))}
            </section>
          </StaggerItem>
        </Stagger>
      </form>
    </AdminShell>
  );
}
