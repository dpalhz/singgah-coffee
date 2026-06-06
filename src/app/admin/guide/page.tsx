import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { getGuideModules } from "./guide-content";
import { GuideViewer } from "./GuideViewer";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function GuidePage() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.dashboard.view);
  if (denied) return denied;
  const modules = getGuideModules();

  return (
    <AdminShell title="Panduan Admin">
      <GuideViewer modules={modules} />
    </AdminShell>
  );
}
