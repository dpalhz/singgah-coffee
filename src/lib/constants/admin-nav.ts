import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  CircleHelp,
  DoorOpen,
  Eye,
  Images,
  LayoutGrid,
  LayoutTemplate,
  MessageSquareQuote,
  Music4,
  ReceiptText,
  Settings,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { ADMIN_ACCESS_KEYS, RBAC_ACCESS } from "@/lib/constants/admin-access";

export type AdminNavItem = {
  accessKey: string;
  href: string;
  icon: LucideIcon;
  labelKey: string;
};

export const ADMIN_NAV_ITEMS = [
  {
    labelKey: "nav.dashboard",
    href: "/admin/dashboard",
    icon: LayoutGrid,
    accessKey: ADMIN_ACCESS_KEYS.dashboard.view,
  },
  {
    labelKey: "nav.menu",
    href: "/admin/menu",
    icon: UtensilsCrossed,
    accessKey: ADMIN_ACCESS_KEYS.menu.list,
  },
  {
    labelKey: "nav.liveMusic",
    href: "/admin/live-music",
    icon: Music4,
    accessKey: ADMIN_ACCESS_KEYS.liveMusic.list,
  },
  {
    labelKey: "nav.events",
    href: "/admin/events",
    icon: CalendarDays,
    accessKey: ADMIN_ACCESS_KEYS.event.list,
  },
  {
    labelKey: "nav.reservation",
    href: "/admin/reservations",
    icon: ChartNoAxesColumn,
    accessKey: ADMIN_ACCESS_KEYS.reservation.list,
  },
  {
    labelKey: "nav.rooms",
    href: "/admin/rooms",
    icon: DoorOpen,
    accessKey: ADMIN_ACCESS_KEYS.room.list,
  },
  {
    labelKey: "gallery.eyebrow",
    href: "/admin/gallery",
    icon: Images,
    accessKey: ADMIN_ACCESS_KEYS.gallery.list,
  },
  {
    labelKey: "admin.feedback.navLabel",
    href: "/admin/feedback",
    icon: MessageSquareQuote,
    accessKey: ADMIN_ACCESS_KEYS.feedback.list,
  },
  {
    labelKey: "nav.expenses",
    href: "/admin/expenses",
    icon: ReceiptText,
    accessKey: ADMIN_ACCESS_KEYS.expense.dashboardView,
  },
  {
    labelKey: "faq.eyebrow",
    href: "/admin/faq",
    icon: CircleHelp,
    accessKey: ADMIN_ACCESS_KEYS.faq.list,
  },
  {
    labelKey: "admin.landing.navLabel",
    href: "/admin/landing",
    icon: LayoutTemplate,
    accessKey: ADMIN_ACCESS_KEYS.landing.detail,
  },
  {
    labelKey: "admin.panels.navLabel",
    href: "/admin/panels",
    icon: Eye,
    accessKey: ADMIN_ACCESS_KEYS.panel.list,
  },
  {
    labelKey: "nav.adminAccess",
    href: "/admin/rbac",
    icon: ShieldCheck,
    accessKey: RBAC_ACCESS.dashboardView,
  },
  {
    labelKey: "nav.settings",
    href: "/admin/settings",
    icon: Settings,
    accessKey: ADMIN_ACCESS_KEYS.settings.detail,
  },
  {
    labelKey: "nav.guide",
    href: "/admin/guide",
    icon: BookOpen,
    accessKey: ADMIN_ACCESS_KEYS.dashboard.view,
  },
] as const satisfies readonly AdminNavItem[];
