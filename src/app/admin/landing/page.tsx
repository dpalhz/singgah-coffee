import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { Eye, EyeOff, LayoutTemplate } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  LandingWidgetDragHandle,
  LandingWidgetSortableList,
  LandingWidgetTemplatePicker,
  LandingWidgetVisibilityToggle,
} from "@/components/admin/LandingWidgetControls";
import { renderHomeWidget } from "@/components/landing/HomeWidgets";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { t } from "@/lib/i18n";
import { getLandingPageData } from "@/lib/landing-page-data";
import { requirePagePermission } from "@/lib/rbac-page";
import {
  toggleLandingWidgetVisibility,
  updateLandingWidgetOrder,
  updateLandingWidgetTemplate,
} from "./actions";

export default async function LandingAdminPage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.landing.detail);
  if (denied) return denied;
  const { data, widgets } = await getLandingPageData({ includeDisabledWidgets: true });
  const activeWidgets = widgets.filter((widget) => widget.isEnabled).length;
  const hiddenWidgets = widgets.length - activeWidgets;

  return (
    <AdminShell title={t("admin.landing.title")}>
      <Stagger className="grid gap-4 md:grid-cols-3">
        {[
          { label: t("admin.landing.activeWidgets"), value: activeWidgets, icon: Eye },
          { label: t("admin.landing.hiddenWidgets"), value: hiddenWidgets, icon: EyeOff },
          { label: t("admin.landing.totalWidgets"), value: widgets.length, icon: LayoutTemplate },
        ].map(({ label, value, icon: Icon }) => (
          <StaggerItem key={label}>
            <div className="card flex min-h-28 items-center justify-between gap-4 p-5">
              <div>
                <p className="subtle text-xs font-black tracking-[0.18em] uppercase">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <div className="mt-6 grid gap-6">
        <Stagger className="grid gap-6">
          <StaggerItem>
            <section className="card p-6">
              <div>
                <h2 className="text-xl font-black">{t("admin.landing.controlTitle")}</h2>
                <p className="subtle mt-2">{t("admin.landing.controlDescription")}</p>
              </div>
            </section>
          </StaggerItem>

          <StaggerItem>
            <LandingWidgetSortableList onReorder={updateLandingWidgetOrder}>
              {widgets.map((widget, index) => (
                <div
                  className="card grid min-w-0 gap-5 p-4 transition sm:p-5"
                  data-landing-widget-key={widget.key}
                  key={widget.key}
                >
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <LandingWidgetDragHandle label={widget.label} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-[var(--surface)] px-2 text-xs font-black text-[var(--muted)]">
                            <span data-widget-order-label>{index + 1}</span>
                          </span>
                          <h3 className="font-black">{widget.label}</h3>
                        </div>
                        <p className="subtle mt-2 text-sm leading-6">{widget.description}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <LandingWidgetTemplatePicker
                        activeTemplateKey={widget.templateKey}
                        onSelect={updateLandingWidgetTemplate}
                        templates={widget.templates}
                        widgetKey={widget.key}
                      >
                        {widget.templates.map((template) => (
                          <div key={template.key}>
                            {renderHomeWidget(widget, data, template.key)}
                          </div>
                        ))}
                      </LandingWidgetTemplatePicker>
                      <LandingWidgetVisibilityToggle
                        defaultEnabled={widget.isEnabled}
                        onToggle={toggleLandingWidgetVisibility}
                        widgetKey={widget.key}
                      />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-black">{t("admin.landing.widgetView")}</p>
                      <p className="subtle text-xs font-semibold">
                        {t("admin.landing.widgetViewHelp")}
                      </p>
                    </div>
                    <div className="border-line overflow-hidden rounded-xl border bg-[var(--background)] [&_a]:pointer-events-none [&_button]:pointer-events-none">
                      {renderHomeWidget(widget, data)}
                    </div>
                  </div>
                </div>
              ))}
            </LandingWidgetSortableList>
          </StaggerItem>
        </Stagger>
      </div>
    </AdminShell>
  );
}
