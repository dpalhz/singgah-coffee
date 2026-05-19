import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, Th, Td } from "@/components/admin/DataTable";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";
import { createCategory, createMenuItem, toggleMenuItem } from "./actions";

export default async function Page() {
  const cats = await db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } });
  const items = await db.menuItem.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <AdminShell title={t("admin.menu.title")}>
      <Stagger className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <StaggerItem>
          <div className="card p-6">
            <h2 className="text-xl font-black">{t("admin.menu.addCategory")}</h2>
            <form action={createCategory} className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
              <input name="name" className="input" placeholder={t("admin.menu.categoryName")} />
              <Button type="submit" variant="primary">
                {t("common.add")}
              </Button>
            </form>
            <h2 className="mt-8 text-xl font-black">{t("admin.menu.addMenuItem")}</h2>
            <form action={createMenuItem} className="mt-4 grid gap-3">
              <input name="name" className="input" placeholder={t("admin.menu.menuName")} />
              <textarea
                name="description"
                className="input"
                placeholder={t("admin.menu.description")}
              />
              <input
                name="price"
                type="number"
                className="input"
                placeholder={t("admin.menu.price")}
              />
              <input name="imageUrl" className="input" placeholder={t("admin.menu.imageUrl")} />
              <select name="categoryId" className="input">
                {cats.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <label className="flex gap-2 text-sm font-bold">
                <input type="checkbox" name="isBestSeller" /> {t("menu.bestSeller")}
              </label>
              <label className="flex gap-2 text-sm font-bold">
                <input type="checkbox" name="isPromo" /> Promo
              </label>
              <Button type="submit" variant="primary">
                {t("admin.menu.createItem")}
              </Button>
            </form>
          </div>
        </StaggerItem>
        <StaggerItem>
          <DataTable>
            <thead>
              <tr>
                <Th>{t("table.name")}</Th>
                <Th>{t("table.category")}</Th>
                <Th>{t("table.price")}</Th>
                <Th>{t("table.status")}</Th>
                <Th>{t("table.action")}</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <Td>
                    <b>{i.name}</b>
                    <p className="subtle">{i.description}</p>
                  </Td>
                  <Td>{i.category.name}</Td>
                  <Td>{formatPrice(i.price.toString())}</Td>
                  <Td>{i.isAvailable ? t("admin.menu.available") : t("admin.menu.soldOut")}</Td>
                  <Td>
                    <form action={toggleMenuItem.bind(null, i.id, i.isAvailable)}>
                      <Button size="sm" type="submit" variant="secondary">
                        {t("admin.menu.toggle")}
                      </Button>
                    </form>
                  </Td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}
