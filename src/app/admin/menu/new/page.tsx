import { AdminShell } from "@/components/admin/AdminShell";
import { MenuEditorFields } from "@/components/admin/MenuEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { createMenuItem } from "../actions";

export default async function Page() {
  const categories = await db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } });

  return (
    <AdminShell title={t("admin.menu.addMenuItem")}>
      <form action={createMenuItem} className="grid gap-6">
        <MenuEditorFields categories={categories} />
      </form>
    </AdminShell>
  );
}
