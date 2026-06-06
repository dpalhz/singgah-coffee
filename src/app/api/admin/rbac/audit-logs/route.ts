import { NextResponse } from "next/server";
import { RBAC_ACCESS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { authorizeAdminAccess } from "@/lib/rbac";

export async function GET() {
  const denied = await authorizeAdminAccess(RBAC_ACCESS.auditLogList);
  if (denied) return denied;

  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ data: logs });
}
