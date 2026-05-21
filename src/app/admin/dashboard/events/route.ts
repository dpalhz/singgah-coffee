import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import {
  getDashboardCalendarEvents,
  parseMonthParam,
  startOfMonth,
} from "@/lib/dashboard-calendar";
import { authOptions } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const month = parseMonthParam(url.searchParams.get("month")) ?? startOfMonth(new Date());
  const payload = await getDashboardCalendarEvents(month);

  return NextResponse.json(payload);
}
