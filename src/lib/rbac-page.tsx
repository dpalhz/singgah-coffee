import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { ForbiddenError, UnauthorizedError, requirePermission } from "@/lib/rbac";

async function getAdminLoginRedirectPath() {
  const pathname = (await headers()).get("x-admin-pathname");

  if (!pathname || !pathname.startsWith("/admin") || pathname.startsWith("/admin/login")) {
    return "/admin/login";
  }

  return `/admin/login?callbackUrl=${encodeURIComponent(pathname)}`;
}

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

    if (
      error instanceof UnauthorizedError ||
      (error instanceof Error && error.message === "Unauthorized")
    ) {
      redirect(await getAdminLoginRedirectPath());
    }

    throw error;
  }
}
