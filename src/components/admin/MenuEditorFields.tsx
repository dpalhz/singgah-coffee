import type { MenuCategory, MenuItem } from "@prisma/client";
import { ChevronDown, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

export function MenuEditorFields({
  categories,
  menu,
}: {
  categories: MenuCategory[];
  menu?: MenuItem;
}) {
  return (
    <div className="grid gap-6">
      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">Ringkasan</p>
          <h2 className="mt-2 text-xl font-black">
            {menu ? "Edit Menu" : t("admin.menu.addMenuItem")}
          </h2>
          <p className="subtle mt-1 text-sm">
            Isi detail menu, harga, kategori, dan label katalog.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="name">
              {t("admin.menu.menuName")}
            </label>
            <input
              className="input"
              defaultValue={menu?.name ?? ""}
              id="name"
              name="name"
              placeholder="Kopi Susu Singgah"
              required
            />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="price">
              {t("admin.menu.price")}
            </label>
            <input
              className="input"
              defaultValue={menu?.price.toString() ?? ""}
              id="price"
              min="0"
              name="price"
              placeholder="25000"
              required
              type="number"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="description">
            {t("admin.menu.description")}
          </label>
          <textarea
            className="input min-h-28"
            defaultValue={menu?.description ?? ""}
            id="description"
            name="description"
            placeholder="Deskripsi singkat yang tampil di katalog menu."
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="categoryId">
              {t("table.category")}
            </label>
            <div className="relative">
              <select
                className="input appearance-none pr-10"
                defaultValue={menu?.categoryId ?? categories[0]?.id}
                disabled={!categories.length}
                id="categoryId"
                name="categoryId"
                required
              >
                {categories.length ? (
                  categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))
                ) : (
                  <option value="">Buat kategori dulu</option>
                )}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-bold" htmlFor="discountPercent">
              Persentase diskon
            </label>
            <input
              className="input"
              defaultValue={menu?.discountPercent ?? 0}
              id="discountPercent"
              max="100"
              min="0"
              name="discountPercent"
              placeholder="0"
              type="number"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <p className="text-sm font-bold">Label</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border bg-[var(--input)] px-4 text-sm font-bold">
              <input
                className="h-4 w-4 accent-[var(--accent)]"
                defaultChecked={menu?.isBestSeller ?? false}
                name="isBestSeller"
                type="checkbox"
              />
              {t("menu.bestSeller")}
            </label>
            <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border bg-[var(--input)] px-4 text-sm font-bold">
              <input
                className="h-4 w-4 accent-[var(--accent)]"
                defaultChecked={menu?.isPromo ?? false}
                name="isPromo"
                type="checkbox"
              />
              Promo
            </label>
          </div>
        </div>

        {menu?.imageUrl ? (
          <div className="grid gap-3 rounded-2xl border border-[var(--line)] bg-white/70 p-4 md:grid-cols-[96px_1fr] md:items-center">
            <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={menu.name} className="h-24 w-24 object-cover" src={menu.imageUrl} />
            </div>
            <div>
              <p className="text-sm font-black">Gambar saat ini</p>
              <p className="subtle mt-1 text-sm break-all">{menu.imageUrl}</p>
            </div>
          </div>
        ) : null}
      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">Media</p>
          <h2 className="mt-2 text-xl font-black">Gambar menu</h2>
          <p className="subtle mt-1 text-sm">
            Upload gambar utama menu. URL gambar tetap tersedia sebagai fallback.
          </p>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="image">
            Upload gambar
          </label>
          <label
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            htmlFor="image"
          >
            <ImagePlus size={16} />
            Upload gambar
          </label>
          <p className="subtle text-xs">JPG, PNG, atau WEBP.</p>
          <input accept="image/*" className="sr-only" id="image" name="image" type="file" />
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-bold" htmlFor="imageUrl">
            {t("admin.menu.imageUrl")}
          </label>
          <input
            className="input"
            defaultValue={menu?.imageUrl ?? ""}
            id="imageUrl"
            name="imageUrl"
            placeholder="https://"
          />
        </div>
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-4 md:p-5">
        <p className="subtle text-sm">
          {menu
            ? "Perubahan langsung diterapkan ke katalog publik."
            : "Menu yang dibuat langsung tampil di katalog publik."}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button href="/admin/menu" variant="secondary">
            {t("common.back")}
          </Button>
          <Button disabled={!categories.length} type="submit" variant="primary">
            {menu ? t("common.save") : t("admin.menu.createItem")}
          </Button>
        </div>
      </div>
    </div>
  );
}
