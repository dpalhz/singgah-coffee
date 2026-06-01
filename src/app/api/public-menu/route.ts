import { NextResponse } from "next/server";
import { getPublicMenuPage, parsePublicMenuFilters } from "@/lib/public-menu";
import { isPublicPanelEnabled } from "@/lib/public-panels";

export async function GET(request: Request) {
  if (!(await isPublicPanelEnabled("menu"))) {
    return NextResponse.json({ error: "Menu is disabled." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const data = await getPublicMenuPage(parsePublicMenuFilters(searchParams));

  return NextResponse.json(data);
}
