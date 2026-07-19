import { aboutTranslations } from "./about";
import { adminAuthTranslations } from "./admin-auth";
import { adminLandingTranslations } from "./admin-landing";
import { adminPanelsTranslations } from "./admin-panels";
import { adminRbacTranslations } from "./admin-rbac";
import { adminSettingsTranslations } from "./admin-settings";
import { brandTranslations } from "./brand";
import { commonTranslations } from "./common";
import { contactTranslations } from "./contact";
import { dashboardTranslations } from "./dashboard";
import { eventTranslations } from "./event";
import { expenseTranslations } from "./expenses";
import { faqTranslations } from "./faq";
import { feedbackTranslations } from "./feedback";
import { galleryTranslations } from "./gallery";
import { homeTranslations } from "./home";
import { liveMusicTranslations } from "./live-music";
import { mapTranslations } from "./map";
import { menuTranslations } from "./menu";
import { metadataTranslations } from "./metadata";
import { navigationTranslations } from "./navigation";
import { promoTranslations } from "./promos";
import { reservationTranslations } from "./reservation";
import { socialMediaTranslations } from "./social-media";
import { tableTranslations } from "./table";
import { workspaceTranslations } from "./workspace";

export const idTranslations = {
  ...metadataTranslations,
  ...brandTranslations,
  ...navigationTranslations,
  ...homeTranslations,
  ...aboutTranslations,
  ...contactTranslations,
  ...faqTranslations,
  ...feedbackTranslations,
  ...galleryTranslations,
  ...mapTranslations,
  ...promoTranslations,
  ...reservationTranslations,
  ...socialMediaTranslations,
  ...workspaceTranslations,
  ...adminAuthTranslations,
  ...adminLandingTranslations,
  ...adminPanelsTranslations,
  ...adminRbacTranslations,
  ...adminSettingsTranslations,
  ...tableTranslations,
  ...commonTranslations,
  ...dashboardTranslations,
  ...eventTranslations,
  ...expenseTranslations,
  ...liveMusicTranslations,
  ...menuTranslations,
} as const;

export const defaultLocale = "id" as const;
export const resources = {
  id: {
    translation: idTranslations,
  },
} as const;

export type Locale = keyof typeof resources;
export type TranslationKey = keyof typeof idTranslations;
