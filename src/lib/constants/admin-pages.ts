import type { ReservationStatus, ScheduleStatus } from "@prisma/client";

export const ADMIN_PAGE_SIZE = {
  events: 10,
  menu: 9,
  liveMusic: 8,
  reservations: 10,
  expenses: 12,
  rbacSummaryRoles: 5,
  rbacSummaryAuditLogs: 5,
  rbacRoles: 10,
  rbacModules: 10,
  rbacPermissions: 10,
  rbacAuditLogs: 20,
} as const;

export const ADMIN_DASHBOARD_WEEKDAY_COLUMNS = [
  {
    labelKey: "admin.dashboard.weekday.mon",
    shortLabelKey: "admin.dashboard.weekday.monShort",
    value: 1,
  },
  {
    labelKey: "admin.dashboard.weekday.tue",
    shortLabelKey: "admin.dashboard.weekday.tueShort",
    value: 2,
  },
  {
    labelKey: "admin.dashboard.weekday.wed",
    shortLabelKey: "admin.dashboard.weekday.wedShort",
    value: 3,
  },
  {
    labelKey: "admin.dashboard.weekday.thu",
    shortLabelKey: "admin.dashboard.weekday.thuShort",
    value: 4,
  },
  {
    labelKey: "admin.dashboard.weekday.fri",
    shortLabelKey: "admin.dashboard.weekday.friShort",
    value: 5,
  },
  {
    labelKey: "admin.dashboard.weekday.sat",
    shortLabelKey: "admin.dashboard.weekday.satShort",
    value: 6,
  },
  {
    labelKey: "admin.dashboard.weekday.sun",
    shortLabelKey: "admin.dashboard.weekday.sunShort",
    value: 0,
  },
] as const;

export const ADMIN_ACTIVE_RESERVATION_STATUSES: ReservationStatus[] = [
  "NEW",
  "CONTACTED",
  "CONFIRMED",
];

export const ADMIN_ACTIVE_SCHEDULE_STATUSES: ScheduleStatus[] = ["SCHEDULED"];
