import { Calendar, Coffee, IceCreamCone, Music } from "lucide-react";
import { RevealSection } from "@/components/motion/Motion";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "./helpers";

export function CategoryBarWidget({
  data,
  templateKey,
}: {
  data: HomeWidgetData;
  templateKey?: string;
}) {
  const items = [
    { key: "hotCoffee", label: "Hot Coffee", icon: Coffee, enabled: isPanelEnabled(data, "menu") },
    {
      key: "coldBrew",
      label: "Cold Brew",
      icon: IceCreamCone,
      enabled: isPanelEnabled(data, "menu"),
    },
    {
      key: "liveMusic",
      label: "Live Music",
      icon: Music,
      enabled: isPanelEnabled(data, "liveMusic"),
    },
    { key: "events", label: "Events", icon: Calendar, enabled: isPanelEnabled(data, "events") },
  ].filter((item) => item.enabled);

  if (!items.length) return null;

  if (templateKey === "links") {
    return (
      <RevealSection className="container-page relative z-10 -mt-6 mb-10 sm:mb-12">
        <div className="border-line flex flex-wrap items-center justify-center gap-2 rounded-xl border bg-white/95 p-2 shadow-[0_8px_30px_var(--shadow)] backdrop-blur">
          {items.map(({ key, label, icon: Icon }) => (
            <div
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-black text-[var(--foreground)] transition hover:bg-[var(--surface)]"
              key={key}
            >
              <Icon className="h-4 w-4 text-[var(--accent)]" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </RevealSection>
    );
  }

  return (
    <RevealSection className="container-page relative z-10 -mt-7 mb-12 flex justify-center sm:mb-14">
      <div className="category-bar">
        {items.map(({ key, label, icon: Icon }) => (
          <div className="category-bar-item" key={key}>
            <Icon className="text-accent h-6 w-6" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </RevealSection>
  );
}
