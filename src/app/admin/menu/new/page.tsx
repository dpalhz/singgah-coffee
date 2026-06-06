import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { AdminShell } from "@/components/admin/AdminShell";
import { MenuEditorFields } from "@/components/admin/MenuEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { createMenuItem } from "../actions";
import { requirePagePermission } from "@/lib/rbac-page";

export default async function Page() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.menu.create);
  if (denied) return denied;
  const categories = await db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } });

  return (
    <AdminShell title={t("admin.menu.addMenuItem")}>
      <form action={createMenuItem} className="grid gap-6">
        <MenuEditorFields categories={categories} />
      </form>
    </AdminShell>
  );
}
