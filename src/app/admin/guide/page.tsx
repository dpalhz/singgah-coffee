import { AdminShell } from "@/components/admin/AdminShell";
import { getGuideModules } from "./guide-content";
import { GuideViewer } from "./GuideViewer";

export default function GuidePage() {
  const modules = getGuideModules();

  return (
    <AdminShell title="Panduan Admin">
      <GuideViewer modules={modules} />
    </AdminShell>
  );
}
