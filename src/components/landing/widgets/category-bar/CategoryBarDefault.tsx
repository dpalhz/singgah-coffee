import { Calendar, Coffee, IceCreamCone, Music } from "lucide-react";
import { RevealSection } from "@/components/motion/Motion";
import type { HomeWidgetData } from "@/lib/landing-page-data";
import { isPanelEnabled } from "../helpers";

export function CategoryBarDefault({ data }: { data: HomeWidgetData }) {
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
