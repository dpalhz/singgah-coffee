import { LIVE_MUSIC_WEEKDAY_LABEL_KEYS } from "@/lib/constants/live-music";
import { t } from "@/lib/i18n";
import type { HomeWidgetData } from "@/lib/landing-page-data";

export function isPanelEnabled(data: HomeWidgetData, key: string) {
  return data.panelEnabled.get(key) ?? true;
}

export function weekdayLabel(weekday: number | null) {
  if (weekday === null || weekday < 0 || weekday > 6) return "-";
  return t(LIVE_MUSIC_WEEKDAY_LABEL_KEYS[weekday as keyof typeof LIVE_MUSIC_WEEKDAY_LABEL_KEYS]);
}
