import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { ForbiddenError, requirePermission } from "@/lib/rbac";

export async function requirePagePermission(accessKey: string) {
  try {
    await requirePermission(accessKey);
    return null;
  } catch (error) {
    if (
      error instanceof ForbiddenError ||
      (error instanceof Error && error.message.startsWith("Missing permission: "))
    ) {
      return <AdminAccessDenied accessKey={accessKey} />;
    }

    throw error;
  }
}
