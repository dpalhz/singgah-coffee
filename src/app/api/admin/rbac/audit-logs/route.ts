import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { RBAC_ACCESS, authorizeAdminAccess } from "@/lib/rbac";

export async function GET() {
  const denied = await authorizeAdminAccess(RBAC_ACCESS.auditLogList);
  if (denied) return denied;

  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ data: logs });
}
