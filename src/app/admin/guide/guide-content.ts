import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "@/lib/i18n";

export type GuideIconKey =
  | "calendar"
  | "chart"
  | "help"
  | "door"
  | "eye"
  | "images"
  | "grid"
  | "template"
  | "feedback"
  | "music"
  | "receipt"
  | "settings"
  | "shield"
  | "menu";

export type GuideModule = {
  slug: string;
  label: string;
  iconKey: GuideIconKey;
  content: string;
};

type GuideModuleMeta = Omit<GuideModule, "content"> & {
  file: string;
};

const GUIDE_CONTENT_DIR = join(process.cwd(), "src/app/admin/guide/content");

const GUIDE_MODULE_META: GuideModuleMeta[] = [
  { slug: "dashboard", label: "Dashboard", iconKey: "grid", file: "dashboard.md" },
  { slug: "expenses", label: t("admin.expenses.title"), iconKey: "receipt", file: "expenses.md" },
  { slug: "menu", label: "Menu", iconKey: "menu", file: "menu.md" },
  { slug: "live-music", label: "Live Music", iconKey: "music", file: "live-music.md" },
  { slug: "events", label: "Events", iconKey: "calendar", file: "events.md" },
  { slug: "reservations", label: "Reservations", iconKey: "chart", file: "reservations.md" },
  { slug: "rooms", label: "Ruangan", iconKey: "door", file: "rooms.md" },
  { slug: "gallery", label: "Gallery", iconKey: "images", file: "gallery.md" },
  { slug: "feedback", label: "Feedback", iconKey: "feedback", file: "feedback.md" },
  { slug: "faq", label: "FAQ", iconKey: "help", file: "faq.md" },
  { slug: "landing", label: "Landing Page", iconKey: "template", file: "landing.md" },
  { slug: "panels", label: "Panels", iconKey: "eye", file: "panels.md" },
  { slug: "rbac", label: t("admin.rbac.guide.label"), iconKey: "shield", file: "rbac.md" },
  { slug: "settings", label: "Settings", iconKey: "settings", file: "settings.md" },
];

function loadGuideContent(file: string) {
  return readFileSync(join(GUIDE_CONTENT_DIR, file), "utf8").trim();
}

export function getGuideModules(): GuideModule[] {
  return GUIDE_MODULE_META.map((module) => ({
    slug: module.slug,
    label: module.label,
    iconKey: module.iconKey,
    content: loadGuideContent(module.file),
  }));
}
