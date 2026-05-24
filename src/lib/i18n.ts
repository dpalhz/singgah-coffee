import i18next from "i18next";
import { defaultLocale, resources, type Locale, type TranslationKey } from "@/lib/i18n/resources";

const interpolationPattern = /{(\w+)}/g;

if (!i18next.isInitialized) {
  i18next.init({
    resources,
    lng: defaultLocale,
    fallbackLng: defaultLocale,
    defaultNS: "translation",
    interpolation: {
      escapeValue: false,
      prefix: "{",
      suffix: "}",
    },
  });
} else {
  i18next.addResourceBundle(
    defaultLocale,
    "translation",
    resources[defaultLocale].translation,
    true,
    true,
  );
}

export { i18next };
export type { Locale, TranslationKey };

export function t(key: TranslationKey) {
  return i18next.t(key);
}

export function formatText(key: TranslationKey, values: Record<string, string>) {
  return i18next.t(key, values);
}

export function interpolationKeys(key: TranslationKey) {
  return Array.from(t(key).matchAll(interpolationPattern), (match) => match[1]);
}

const statusKeys: Record<string, TranslationKey> = {
  UPCOMING: "common.status.upcoming",
  ONGOING: "common.status.ongoing",
  FINISHED: "common.status.finished",
  CANCELLED: "common.status.cancelled",
  SCHEDULED: "common.status.scheduled",
  DRAFT: "common.status.draft",
  PUBLISHED: "common.status.published",
  NEW: "common.status.new",
  CONTACTED: "common.status.contacted",
  CONFIRMED: "common.status.confirmed",
  COMPLETED: "common.status.completed",
};

export function statusLabel(status: string) {
  const key = statusKeys[status];
  return key ? t(key) : status;
}

const reservationTypeLabels: Record<string, TranslationKey> = {
  "Table Booking": "reservation.type.table",
  "Room / Work Space": "reservation.type.room",
  "Private Event": "reservation.type.event",
  "General Inquiry": "reservation.type.general",
};

export function reservationTypeLabel(type: string) {
  const key = reservationTypeLabels[type];
  return key ? t(key) : type;
}
