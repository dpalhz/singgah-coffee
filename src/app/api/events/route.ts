import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const PAGE_SIZE = 9;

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
    take: PAGE_SIZE + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = events.length > PAGE_SIZE;
  const items = hasMore ? events.slice(0, PAGE_SIZE) : events;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return NextResponse.json({ items, nextCursor });
}
