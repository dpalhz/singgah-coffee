"use client";

import type { MenuCategory, MenuItem } from "@prisma/client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Link2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

export function MenuEditorFields({
  categories,
  menu,
}: {
  categories: MenuCategory[];
  menu?: MenuItem;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const objectPreviewUrlRef = useRef<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState(menu?.imageUrl ?? "");
  const [fileName, setFileName] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState(menu?.imageUrl ?? "");
  const imageInputId = menu ? `image-${menu.id}` : "image";

  const revokeObjectPreview = () => {
    if (objectPreviewUrlRef.current) {
      URL.revokeObjectURL(objectPreviewUrlRef.current);
      objectPreviewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (objectPreviewUrlRef.current) {
        URL.revokeObjectURL(objectPreviewUrlRef.current);
      }
    };
  }, []);

  const resetImageInput = () => {
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    revokeObjectPreview();
    const objectUrl = URL.createObjectURL(file);
    objectPreviewUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
    setFileName(file.name);
  };

  const clearUploadedImage = () => {
    revokeObjectPreview();
    resetImageInput();
    setFileName("");
    setPreviewUrl(fallbackUrl);
  };

  const handleFallbackUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextUrl = event.target.value;
    setFallbackUrl(nextUrl);
    if (!fileName) setPreviewUrl(nextUrl);
  };

  return (
    <div className="grid gap-6">
      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.menu.form.overview")}
          </p>
          <h2 className="mt-2 text-xl font-black">
            {menu ? t("admin.menu.form.editTitle") : t("admin.menu.addMenuItem")}
          </h2>
          <p className="subtle mt-1 text-sm">{t("admin.menu.form.subtitle")}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field htmlFor="name" label={t("admin.menu.menuName")} required>
            <Input
              defaultValue={menu?.name ?? ""}
              id="name"
              name="name"
              placeholder={t("admin.menu.form.namePlaceholder")}
              required
            />
          </Field>
          <Field htmlFor="price" label={t("admin.menu.price")} required>
            <Input
              defaultValue={menu?.price.toString() ?? ""}
              id="price"
              min="0"
              name="price"
              placeholder={t("admin.menu.form.pricePlaceholder")}
              required
              type="number"
            />
          </Field>
        </div>

        <Field htmlFor="description" label={t("admin.menu.description")}>
          <Textarea
            className="min-h-28"
            defaultValue={menu?.description ?? ""}
            id="description"
            name="description"
            placeholder={t("admin.menu.form.descriptionPlaceholder")}
          />
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field htmlFor="categoryId" label={t("table.category")} required>
            <Select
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
                <option value="">{t("admin.menu.form.createCategoryFirst")}</option>
              )}
            </Select>
          </Field>

          <Field htmlFor="discountPercent" label={t("admin.menu.form.discountPercent")}>
            <Input
              defaultValue={menu?.discountPercent ?? 0}
              id="discountPercent"
              max="100"
              min="0"
              name="discountPercent"
              placeholder="0"
              type="number"
            />
          </Field>
        </div>

        <div className="grid gap-2">
          <p className="text-sm font-bold">{t("admin.menu.form.labels")}</p>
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
              {t("menu.promo")}
            </label>
          </div>
        </div>

        {menu?.imageUrl ? (
          <div className="rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_72%,transparent)] p-4">
            <p className="text-sm font-black">{t("admin.menu.form.currentImage")}</p>
            <p className="subtle mt-1 text-sm break-all">{menu.imageUrl}</p>
          </div>
        ) : null}
      </section>

      <section className="card grid gap-5 p-6 md:p-7">
        <div>
          <p className="text-accent text-xs font-black tracking-[0.2em] uppercase">
            {t("admin.menu.form.media")}
          </p>
          <h2 className="mt-2 text-xl font-black">{t("admin.menu.form.imageTitle")}</h2>
          <p className="subtle mt-1 text-sm">{t("admin.menu.form.imageSubtitle")}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="relative min-h-72 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            {previewUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={menu?.name ?? t("admin.menu.form.previewAlt")}
                  className="h-full min-h-72 w-full object-cover"
                  src={previewUrl}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 text-white">
                  <p className="text-sm font-black">
                    {fileName || t("admin.menu.form.previewCurrent")}
                  </p>
                  <p className="mt-1 text-xs text-white/80">
                    {fileName
                      ? t("admin.menu.form.previewNewHint")
                      : t("admin.menu.form.previewCurrentHint")}
                  </p>
                </div>
              </>
            ) : (
              <div className="grid min-h-72 place-items-center p-6 text-center">
                <div>
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                    <ImagePlus className="h-6 w-6" />
                  </span>
                  <p className="mt-4 text-sm font-black">{t("admin.menu.form.noImage")}</p>
                  <p className="subtle mt-1 text-xs">{t("admin.menu.form.noImageHint")}</p>
                </div>
              </div>
            )}
          </div>

          <div className="grid content-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div>
              <p className="text-sm font-black">{t("admin.menu.form.uploadImage")}</p>
              <p className="subtle mt-1 text-xs leading-5">{t("admin.menu.form.imageFormat")}</p>
            </div>

            <div className="grid gap-2">
              <label
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                htmlFor={imageInputId}
              >
                <ImagePlus className="h-4 w-4" />
                {previewUrl ? t("admin.menu.form.changeImage") : t("admin.menu.form.chooseImage")}
              </label>
              <input
                accept="image/*"
                className="sr-only"
                id={imageInputId}
                name="image"
                onChange={handleImageChange}
                ref={imageInputRef}
                type="file"
              />
              {fileName ? (
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[color-mix(in_srgb,var(--danger)_35%,var(--line))] bg-[color-mix(in_srgb,var(--danger)_8%,var(--card))] px-4 py-3 text-sm font-bold text-[var(--danger-ink)] transition hover:bg-[color-mix(in_srgb,var(--danger)_14%,var(--card))]"
                  onClick={clearUploadedImage}
                  type="button"
                >
                  <Trash2 className="h-4 w-4" />
                  {t("admin.menu.form.cancelNewImage")}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <Field
          description={t("admin.menu.form.imageUrlHint")}
          htmlFor="imageUrl"
          label={
            <span className="inline-flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[var(--muted)]" />
              {t("admin.menu.imageUrl")}
            </span>
          }
        >
          <Input
            id="imageUrl"
            name="imageUrl"
            onChange={handleFallbackUrlChange}
            placeholder="https://"
            value={fallbackUrl}
          />
        </Field>
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-4 md:p-5">
        <p className="subtle text-sm">
          {menu ? t("admin.menu.form.updateHint") : t("admin.menu.form.createHint")}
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
