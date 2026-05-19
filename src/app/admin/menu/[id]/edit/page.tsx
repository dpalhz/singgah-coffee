import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { MenuEditorFields } from "@/components/admin/MenuEditorFields";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateMenuItem } from "../../actions";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [menu, categories] = await Promise.all([
    db.menuItem.findUnique({ where: { id } }),
    db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } }),
  ]);

  if (!menu) notFound();

  return (
    <AdminShell title={t("admin.menu.edit")}>
      <form action={updateMenuItem.bind(null, menu.id)} className="grid gap-6">
        <MenuEditorFields categories={categories} menu={menu} />
      </form>
    </AdminShell>
  );
}
