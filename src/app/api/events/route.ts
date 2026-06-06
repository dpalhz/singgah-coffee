import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_PAGE_SIZE } from "@/lib/constants/public-pages";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("q")?.trim() || "";
  const cursor = searchParams.get("cursor") || undefined;

  const where = {
    publicationStatus: "PUBLISHED" as const,
    ...(search ? { title: { contains: search, mode: "insensitive" as const } } : {}),
  };

  const events = await db.event.findMany({
    where,
    include: { images: { orderBy: { displayOrder: "asc" } } },
    orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    take: PUBLIC_PAGE_SIZE.events + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = events.length > PUBLIC_PAGE_SIZE.events;
  const items = hasMore ? events.slice(0, PUBLIC_PAGE_SIZE.events) : events;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return NextResponse.json({ items, nextCursor });
}
