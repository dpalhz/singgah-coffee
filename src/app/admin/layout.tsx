import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";
import { getAdminRouteAccessKey } from "@/lib/admin-route-access";
import { ForbiddenError, UnauthorizedError, requirePermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-admin-pathname") || "";
  const accessKey = getAdminRouteAccessKey(pathname);

  if (accessKey) {
    try {
      await requirePermission(accessKey);
    } catch (error) {
      if (
        error instanceof UnauthorizedError ||
        (error instanceof Error && error.message === "Unauthorized")
      ) {
        redirect("/admin/login");
      }

      if (error instanceof ForbiddenError) {
        return (
          <AdminShell title="Access denied">
            <div className="card grid max-w-2xl gap-4 p-6">
              <p className="text-lg font-black">You do not have access to this admin page.</p>
              <p className="subtle text-sm font-semibold">
                Required permission:{" "}
                <code className="rounded bg-[var(--surface)] px-1.5 py-0.5">{accessKey}</code>
              </p>
              <div>
                <Button href="/admin/dashboard" variant="secondary">
                  Back to dashboard
                </Button>
              </div>
            </div>
          </AdminShell>
        );
      }

      throw error;
    }
  }

  return children;
}
