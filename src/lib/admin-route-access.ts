type RouteRule = {
  pattern: RegExp;
  accessKey: string;
};

const ADMIN_ROUTE_RULES: RouteRule[] = [
  { pattern: /^\/admin\/dashboard\/?$/, accessKey: "admin.dashboard.view" },

  { pattern: /^\/admin\/events\/new\/?$/, accessKey: "admin.event.create" },
  { pattern: /^\/admin\/events\/[^/]+\/edit\/?$/, accessKey: "admin.event.edit" },
  { pattern: /^\/admin\/events\/[^/]+(?:\/preview)?\/?$/, accessKey: "admin.event.detail" },
  { pattern: /^\/admin\/events\/?$/, accessKey: "admin.event.list" },

  { pattern: /^\/admin\/menu\/new\/?$/, accessKey: "admin.menu.create" },
  { pattern: /^\/admin\/menu\/[^/]+\/edit\/?$/, accessKey: "admin.menu.edit" },
  { pattern: /^\/admin\/menu\/[^/]+\/?$/, accessKey: "admin.menu.detail" },
  { pattern: /^\/admin\/menu\/?$/, accessKey: "admin.menu.list" },

  { pattern: /^\/admin\/live-music\/new\/?$/, accessKey: "admin.live-music.create" },
  { pattern: /^\/admin\/live-music\/[^/]+\/edit\/?$/, accessKey: "admin.live-music.edit" },
  { pattern: /^\/admin\/live-music\/[^/]+\/?$/, accessKey: "admin.live-music.detail" },
  { pattern: /^\/admin\/live-music\/?$/, accessKey: "admin.live-music.list" },

  { pattern: /^\/admin\/reservations\/[^/]+\/edit\/?$/, accessKey: "admin.reservation.edit" },
  { pattern: /^\/admin\/reservations\/[^/]+\/?$/, accessKey: "admin.reservation.detail" },
  { pattern: /^\/admin\/reservations\/?$/, accessKey: "admin.reservation.list" },

  { pattern: /^\/admin\/rooms\/new\/?$/, accessKey: "admin.room.create" },
  { pattern: /^\/admin\/rooms\/[^/]+\/edit\/?$/, accessKey: "admin.room.edit" },
  { pattern: /^\/admin\/rooms\/[^/]+\/?$/, accessKey: "admin.room.detail" },
  { pattern: /^\/admin\/rooms\/?$/, accessKey: "admin.room.list" },

  { pattern: /^\/admin\/gallery\/new\/?$/, accessKey: "admin.gallery.create" },
  { pattern: /^\/admin\/gallery\/[^/]+\/edit\/?$/, accessKey: "admin.gallery.edit" },
  { pattern: /^\/admin\/gallery\/[^/]+\/?$/, accessKey: "admin.gallery.detail" },
  { pattern: /^\/admin\/gallery\/?$/, accessKey: "admin.gallery.list" },

  { pattern: /^\/admin\/feedback\/new\/?$/, accessKey: "admin.feedback.create" },
  { pattern: /^\/admin\/feedback\/[^/]+\/edit\/?$/, accessKey: "admin.feedback.edit" },
  { pattern: /^\/admin\/feedback\/[^/]+\/?$/, accessKey: "admin.feedback.detail" },
  { pattern: /^\/admin\/feedback\/?$/, accessKey: "admin.feedback.list" },

  { pattern: /^\/admin\/faq\/new\/?$/, accessKey: "admin.faq.create" },
  { pattern: /^\/admin\/faq\/[^/]+\/edit\/?$/, accessKey: "admin.faq.edit" },
  { pattern: /^\/admin\/faq\/[^/]+\/?$/, accessKey: "admin.faq.detail" },
  { pattern: /^\/admin\/faq\/?$/, accessKey: "admin.faq.list" },

  { pattern: /^\/admin\/landing\/?$/, accessKey: "admin.landing.detail" },
  { pattern: /^\/admin\/panels\/?$/, accessKey: "admin.panel.list" },
  { pattern: /^\/admin\/settings\/?$/, accessKey: "admin.settings.detail" },

  { pattern: /^\/admin\/rbac\/roles\/[^/]+\/?$/, accessKey: "admin.rbac.role.detail" },
  { pattern: /^\/admin\/rbac\/roles\/?$/, accessKey: "admin.rbac.role.list" },
  { pattern: /^\/admin\/rbac\/permissions\/?$/, accessKey: "admin.rbac.permission.list" },
  { pattern: /^\/admin\/rbac\/modules\/[^/]+\/?$/, accessKey: "admin.rbac.module.detail" },
  { pattern: /^\/admin\/rbac\/modules\/?$/, accessKey: "admin.rbac.module.list" },
  { pattern: /^\/admin\/rbac\/user-assignments\/?$/, accessKey: "admin.rbac.user-assignment.list" },
  { pattern: /^\/admin\/rbac\/audit-logs\/?$/, accessKey: "admin.rbac.audit-log.list" },
  { pattern: /^\/admin\/rbac\/?$/, accessKey: "admin.rbac.dashboard.view" },
];

export function getAdminRouteAccessKey(pathname: string) {
  if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/login")) return null;
  return ADMIN_ROUTE_RULES.find((rule) => rule.pattern.test(pathname))?.accessKey ?? null;
}
