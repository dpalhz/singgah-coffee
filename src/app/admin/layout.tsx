import { getServerSession } from "next-auth";
import { AdminAccessProvider } from "@/components/admin/AdminAccessProvider";
import { authOptions } from "@/lib/auth";
import { getAdminUserEffectivePermissionKeys } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const adminUserId = session?.user && "id" in session.user ? session.user.id : undefined;
  let permissionKeys: string[] = [];

  if (typeof adminUserId === "string") {
    permissionKeys = Array.from(await getAdminUserEffectivePermissionKeys(adminUserId));
  }

  return <AdminAccessProvider permissionKeys={permissionKeys}>{children}</AdminAccessProvider>;
}
