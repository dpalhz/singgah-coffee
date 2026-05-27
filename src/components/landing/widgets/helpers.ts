import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";

const WEEKDAY_LABEL_KEYS = {
  0: "admin.music.weekday.0",
  1: "admin.music.weekday.1",
  2: "admin.music.weekday.2",
  3: "admin.music.weekday.3",
  4: "admin.music.weekday.4",
  5: "admin.music.weekday.5",
  6: "admin.music.weekday.6",
} as const;

export function isPanelEnabled(data: HomeWidgetData, key: string) {
  return data.panelEnabled.get(key) ?? true;
}

export function weekdayLabel(weekday: number | null) {
  if (weekday === null || weekday < 0 || weekday > 6) return "-";
  return t(WEEKDAY_LABEL_KEYS[weekday as keyof typeof WEEKDAY_LABEL_KEYS]);
}
