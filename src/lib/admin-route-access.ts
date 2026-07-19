import { ADMIN_ACCESS_KEYS, RBAC_ACCESS } from "@/lib/constants/admin-access";

type RouteRule = {
  pattern: RegExp;
  accessKey: string;
};

const ADMIN_ROUTE_RULES: RouteRule[] = [
  { pattern: /^\/admin\/dashboard\/?$/, accessKey: ADMIN_ACCESS_KEYS.dashboard.view },

  { pattern: /^\/admin\/events\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.event.create },
  { pattern: /^\/admin\/events\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.event.edit },
  {
    pattern: /^\/admin\/events\/[^/]+(?:\/preview)?\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.event.detail,
  },
  { pattern: /^\/admin\/events\/?$/, accessKey: ADMIN_ACCESS_KEYS.event.list },

  { pattern: /^\/admin\/menu\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.menu.create },
  { pattern: /^\/admin\/menu\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.menu.edit },
  { pattern: /^\/admin\/menu\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.menu.detail },
  { pattern: /^\/admin\/menu\/?$/, accessKey: ADMIN_ACCESS_KEYS.menu.list },

  { pattern: /^\/admin\/live-music\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.liveMusic.create },
  { pattern: /^\/admin\/live-music\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.liveMusic.edit },
  { pattern: /^\/admin\/live-music\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.liveMusic.detail },
  { pattern: /^\/admin\/live-music\/?$/, accessKey: ADMIN_ACCESS_KEYS.liveMusic.list },

  {
    pattern: /^\/admin\/reservations\/[^/]+\/edit\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.reservation.edit,
  },
  { pattern: /^\/admin\/reservations\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.reservation.detail },
  { pattern: /^\/admin\/reservations\/?$/, accessKey: ADMIN_ACCESS_KEYS.reservation.list },

  { pattern: /^\/admin\/rooms\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.room.create },
  { pattern: /^\/admin\/rooms\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.room.edit },
  { pattern: /^\/admin\/rooms\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.room.detail },
  { pattern: /^\/admin\/rooms\/?$/, accessKey: ADMIN_ACCESS_KEYS.room.list },

  { pattern: /^\/admin\/gallery\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.gallery.create },
  { pattern: /^\/admin\/gallery\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.gallery.edit },
  { pattern: /^\/admin\/gallery\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.gallery.detail },
  { pattern: /^\/admin\/gallery\/?$/, accessKey: ADMIN_ACCESS_KEYS.gallery.list },

  { pattern: /^\/admin\/feedback\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.feedback.create },
  { pattern: /^\/admin\/feedback\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.feedback.edit },
  { pattern: /^\/admin\/feedback\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.feedback.detail },
  { pattern: /^\/admin\/feedback\/?$/, accessKey: ADMIN_ACCESS_KEYS.feedback.list },

  {
    pattern: /^\/admin\/expenses\/report\.pdf\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.pdfGenerate,
  },
  {
    pattern: /^\/admin\/expenses\/breakdown\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.breakdownView,
  },
  {
    pattern: /^\/admin\/expenses\/import\/template\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.templateDownload,
  },
  {
    pattern: /^\/admin\/expenses\/import\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.import,
  },
  {
    pattern: /^\/admin\/expenses\/categories\/new\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.categoryCreate,
  },
  {
    pattern: /^\/admin\/expenses\/categories\/[^/]+\/edit\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.categoryEdit,
  },
  {
    pattern: /^\/admin\/expenses\/categories\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.categoryList,
  },
  {
    pattern: /^\/admin\/expenses\/new\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.create,
  },
  {
    pattern: /^\/admin\/expenses\/[^/]+\/edit\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.edit,
  },
  {
    pattern: /^\/admin\/expenses\/records\/export\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.export,
  },
  {
    pattern: /^\/admin\/expenses\/records\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.list,
  },
  {
    pattern: /^\/admin\/expenses\/[^/]+\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.detail,
  },
  {
    pattern: /^\/admin\/expenses\/?$/,
    accessKey: ADMIN_ACCESS_KEYS.expense.dashboardView,
  },

  { pattern: /^\/admin\/faq\/new\/?$/, accessKey: ADMIN_ACCESS_KEYS.faq.create },
  { pattern: /^\/admin\/faq\/[^/]+\/edit\/?$/, accessKey: ADMIN_ACCESS_KEYS.faq.edit },
  { pattern: /^\/admin\/faq\/[^/]+\/?$/, accessKey: ADMIN_ACCESS_KEYS.faq.detail },
  { pattern: /^\/admin\/faq\/?$/, accessKey: ADMIN_ACCESS_KEYS.faq.list },

  { pattern: /^\/admin\/landing\/?$/, accessKey: ADMIN_ACCESS_KEYS.landing.detail },
  { pattern: /^\/admin\/panels\/?$/, accessKey: ADMIN_ACCESS_KEYS.panel.list },
  { pattern: /^\/admin\/settings\/?$/, accessKey: ADMIN_ACCESS_KEYS.settings.detail },

  { pattern: /^\/admin\/rbac\/roles\/[^/]+\/?$/, accessKey: RBAC_ACCESS.roleDetail },
  { pattern: /^\/admin\/rbac\/roles\/?$/, accessKey: RBAC_ACCESS.roleList },
  { pattern: /^\/admin\/rbac\/permissions\/?$/, accessKey: RBAC_ACCESS.permissionList },
  { pattern: /^\/admin\/rbac\/modules\/[^/]+\/?$/, accessKey: RBAC_ACCESS.moduleDetail },
  { pattern: /^\/admin\/rbac\/modules\/?$/, accessKey: RBAC_ACCESS.moduleList },
  { pattern: /^\/admin\/rbac\/user-assignments\/?$/, accessKey: RBAC_ACCESS.userAssignmentList },
  { pattern: /^\/admin\/rbac\/audit-logs\/?$/, accessKey: RBAC_ACCESS.auditLogList },
  { pattern: /^\/admin\/rbac\/?$/, accessKey: RBAC_ACCESS.dashboardView },
];

export function getAdminRouteAccessKey(pathname: string) {
  if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/login")) return null;
  return ADMIN_ROUTE_RULES.find((rule) => rule.pattern.test(pathname))?.accessKey ?? null;
}
