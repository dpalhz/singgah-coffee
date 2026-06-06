import { NextResponse } from "next/server";
import { getAdminUserEffectivePermissionKeys, getCurrentAdminUser } from "@/lib/rbac";

export async function GET() {
  const user = await getCurrentAdminUser();
  const permissionKeys = await getAdminUserEffectivePermissionKeys(user.id);

  return NextResponse.json({
    permissionKeys: Array.from(permissionKeys),
    user: {
      email: user.email,
      id: user.id,
      name: user.name,
      role: user.role,
    },
  });
}
