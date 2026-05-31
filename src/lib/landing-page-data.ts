import { db } from "@/lib/db";
import {
  getLandingWidgets,
  type LandingWidgetConfig,
  type LandingWidgetKey,
} from "@/lib/landing-widgets";
import { getPublicPanels } from "@/lib/public-panels";

type HomeSlide = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
};

type HomeMenuItem = {
  id: string;
  name: string;
  price: { toString(): string };
  discountPercent: number;
  imageUrl: string | null;
  category: {
    name: string;
  };
};

type HomeMusic = {
  performerName: string;
  scheduleType: "ROUTINE" | "SPECIAL";
  scheduleDate: Date | null;
  weekday: number | null;
  startTime: string | null;
} | null;

type HomeEvent = {
  title: string;
  slug: string;
  eventDate: Date;
  location: string | null;
} | null;

type HomeGalleryItem = {
  id: string;
  title: string;
  imageUrl: string;
};

export type HomeFeedback = {
  id: string;
  customerName: string;
  customerRole: string | null;
  avatarUrl: string | null;
  quote: string;
  rating: number;
  highlight: string | null;
};

type HomeContact = {
  address: string | null;
} | null;

type CustomerFeedbackDelegate = {
  findMany: (args: {
    where: { isActive: boolean };
    orderBy: Array<Record<string, "asc" | "desc">>;
    take: number;
    select: Record<keyof HomeFeedback, true>;
  }) => Promise<HomeFeedback[]>;
};

export type HomeWidgetData = {
  contact: HomeContact;
  event: HomeEvent;
  feedback: HomeFeedback[];
  gallery: HomeGalleryItem[];
  menu: HomeMenuItem[];
  music: HomeMusic;
  panelEnabled: Map<string, boolean>;
  slides: HomeSlide[];
};

export type LandingPageData = {
  data: HomeWidgetData;
  renderWidgets: LandingWidgetConfig[];
  widgets: LandingWidgetConfig[];
};

export async function getLandingPageData({
  includeDisabledWidgets = false,
}: {
  includeDisabledWidgets?: boolean;
} = {}): Promise<LandingPageData> {
  const [panels, widgets] = await Promise.all([getPublicPanels(), getLandingWidgets()]);
  const renderWidgets = includeDisabledWidgets
    ? widgets
    : widgets.filter((widget) => widget.isEnabled);
  const panelEnabled = new Map(panels.map((panel) => [panel.key, panel.isEnabled]));
  const renderWidgetKeys = new Set(renderWidgets.map((widget) => widget.key));
  const hasWidget = (key: LandingWidgetKey) => renderWidgetKeys.has(key);
  const menuEnabled = panelEnabled.get("menu") ?? true;
  const musicEnabled = panelEnabled.get("liveMusic") ?? true;
  const eventsEnabled = panelEnabled.get("events") ?? true;
  const galleryEnabled = panelEnabled.get("gallery") ?? true;
  const reservationEnabled = panelEnabled.get("reservation") ?? true;
  const contactEnabled = panelEnabled.get("contact") ?? true;
  const needsSlides = hasWidget("hero") || hasWidget("highlights");
  const needsMenu = hasWidget("featuredMenu") && menuEnabled;
  const needsMusic = hasWidget("musicEvents") && musicEnabled;
  const needsEvent = hasWidget("musicEvents") && eventsEnabled;
  const needsFeedback = hasWidget("feedback");
  const needsGallery = hasWidget("gallery") && galleryEnabled;
  const needsContact = hasWidget("reserveCta") && (contactEnabled || reservationEnabled);

  const [slides, menu, music, event, feedback, gallery, contact] = await Promise.all([
    needsSlides
      ? db.heroSlide.findMany({
          where: { isActive: true },
          orderBy: { displayOrder: "asc" },
          take: 3,
        })
      : Promise.resolve([]),
    needsMenu
      ? db.menuItem.findMany({
          where: { isAvailable: true },
          include: { category: true },
          take: 5,
          orderBy: [{ isBestSeller: "desc" }, { displayOrder: "asc" }],
        })
      : Promise.resolve([]),
    needsMusic
      ? db.liveMusicSchedule.findFirst({
          where: { status: "SCHEDULED" },
          orderBy: [{ scheduleType: "desc" }, { scheduleDate: "asc" }, { weekday: "asc" }],
        })
      : Promise.resolve(null),
    needsEvent
      ? db.event.findFirst({
          where: { publicationStatus: "PUBLISHED", status: "UPCOMING" },
          orderBy: { eventDate: "asc" },
        })
      : Promise.resolve(null),
    needsFeedback ? getHomeFeedback() : Promise.resolve([]),
    needsGallery
      ? db.galleryItem.findMany({ where: { isActive: true }, take: 3 })
      : Promise.resolve([]),
    needsContact ? db.contactInfo.findFirst() : Promise.resolve(null),
  ]);

  return {
    data: {
      contact,
      event,
      feedback,
      gallery,
      menu,
      music,
      panelEnabled,
      slides,
    },
    renderWidgets,
    widgets,
  };
}

async function getHomeFeedback() {
  const customerFeedback = (db as unknown as { customerFeedback?: CustomerFeedbackDelegate })
    .customerFeedback;

  if (!customerFeedback) return [];

  try {
    return await customerFeedback.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
      take: 10,
      select: {
        id: true,
        customerName: true,
        customerRole: true,
        avatarUrl: true,
        quote: true,
        rating: true,
        highlight: true,
      },
    });
  } catch {
    return [];
  }
}
