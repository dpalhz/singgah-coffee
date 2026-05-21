import type { EventStatus, PublicationStatus } from "@prisma/client";
import { db } from "@/lib/db";

export const DASHBOARD_EVENT_CALENDAR_LIMIT = 80;
export const DASHBOARD_ACTIVE_EVENT_STATUSES: EventStatus[] = ["UPCOMING", "ONGOING"];
export const DASHBOARD_ACTIVE_PUBLICATION_STATUSES: PublicationStatus[] = ["PUBLISHED", "DRAFT"];

export type DashboardCalendarEvent = {
  id: string;
  title: string;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  location: string | null;
  status: EventStatus;
  publicationStatus: PublicationStatus;
  isFeatured: boolean;
};

export type DashboardCalendarPayload = {
  events: DashboardCalendarEvent[];
  limit: number;
  month: string;
};

export async function getDashboardCalendarEvents(month: Date): Promise<DashboardCalendarPayload> {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(monthStart);
  const events = await db.event.findMany({
    where: {
      eventDate: { gte: monthStart, lte: monthEnd },
      status: { in: DASHBOARD_ACTIVE_EVENT_STATUSES },
      publicationStatus: { in: DASHBOARD_ACTIVE_PUBLICATION_STATUSES },
    },
    orderBy: [{ eventDate: "asc" }, { startTime: "asc" }],
    select: {
      id: true,
      title: true,
      eventDate: true,
      startTime: true,
      endTime: true,
      location: true,
      status: true,
      publicationStatus: true,
      isFeatured: true,
    },
    take: DASHBOARD_EVENT_CALENDAR_LIMIT,
  });

  return {
    events: events.map((event) => ({
      ...event,
      eventDate: dateKey(event.eventDate),
    })),
    limit: DASHBOARD_EVENT_CALENDAR_LIMIT,
    month: monthInputValue(monthStart),
  };
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function parseMonthParam(value?: string | null) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1) return null;
  return date;
}

export function monthInputValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}
