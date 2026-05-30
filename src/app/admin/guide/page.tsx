import { AdminShell } from "@/components/admin/AdminShell";
import { GuideViewer } from "./GuideViewer";

export default function GuidePage() {
  return (
    <AdminShell title="Panduan Admin">
      <GuideViewer />
    </AdminShell>
  );
}
