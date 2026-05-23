import { ArrowLeft, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

type GalleryFormProps = {
  action: (formData: FormData) => Promise<void>;
  item?: {
    id: string;
    title: string;
    imageUrl: string;
    category: string | null;
    displayOrder: number;
    isActive: boolean;
  };
};

export function GalleryForm({ action, item }: GalleryFormProps) {
  const isEditing = Boolean(item);

  return (
    <form action={action} className="grid gap-6">
      <div className="flex items-center gap-3">
        <Button
          href="/admin/gallery"
          prefix={<ArrowLeft className="h-4 w-4" />}
          size="sm"
          variant="ghost"
        >
          {t("common.back")}
        </Button>
        <h1 className="text-xl font-black">
          {isEditing ? t("admin.gallery.edit") : t("admin.gallery.add")}
        </h1>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.gallery.content")}
        </h2>
        <div>
          <label className="label" htmlFor="title">
            {t("admin.gallery.titleRequired")}
          </label>
          <input
            className="input"
            defaultValue={item?.title || ""}
            id="title"
            name="title"
            placeholder={t("admin.gallery.titlePlaceholder")}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="category">
            {t("admin.gallery.category")}
          </label>
          <input
            className="input"
            defaultValue={item?.category || ""}
            id="category"
            name="category"
            placeholder={t("admin.gallery.categoryPlaceholder")}
          />
        </div>
      </div>

      <div className="card grid gap-4 p-6">
        <div>
          <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
            {t("admin.gallery.media")}
          </h2>
          <p className="subtle mt-2 text-sm">{t("admin.gallery.mediaHint")}</p>
        </div>

        {item?.imageUrl ? (
          <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={item.title}
              className="aspect-[16/9] w-full object-cover"
              src={item.imageUrl}
            />
            <p className="subtle border-line border-t px-4 py-3 text-xs">
              {t("admin.gallery.currentImage")}
            </p>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="image">
              {t("admin.gallery.imageFile")}
            </label>
            <label
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              htmlFor="image"
            >
              <ImagePlus className="h-4 w-4" />
              {t("admin.gallery.imageFile")}
            </label>
            <input accept="image/*" className="sr-only" id="image" name="image" type="file" />
          </div>
          <div>
            <label className="label" htmlFor="imageUrl">
              {t("admin.gallery.imageUrl")}
            </label>
            <input
              className="input"
              defaultValue={item?.imageUrl || ""}
              id="imageUrl"
              name="imageUrl"
              placeholder={t("admin.gallery.imageUrlPlaceholder")}
            />
          </div>
        </div>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.gallery.settings")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="displayOrder">
              {t("admin.gallery.displayOrder")}
            </label>
            <input
              className="input"
              defaultValue={item?.displayOrder ?? 0}
              id="displayOrder"
              name="displayOrder"
              type="number"
            />
          </div>
          <label className="flex items-center gap-3 self-end rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm">
            <input defaultChecked={item?.isActive ?? true} name="isActive" type="checkbox" />
            <span>
              <b>{t("admin.gallery.active")}</b>
              <span className="subtle block text-xs">{t("admin.gallery.activeDescription")}</span>
            </span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button href="/admin/gallery" variant="ghost">
          {t("common.cancel")}
        </Button>
        <Button type="submit" variant="primary">
          {isEditing ? t("admin.gallery.save") : t("admin.gallery.create")}
        </Button>
      </div>
    </form>
  );
}
