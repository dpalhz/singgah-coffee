import { ArrowLeft, ImagePlus } from "lucide-react";
import { RatingStars } from "@/components/ui/RatingStars";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

type FeedbackFormProps = {
  action: (formData: FormData) => Promise<void>;
  feedback?: {
    id: string;
    customerName: string;
    customerRole: string | null;
    avatarUrl: string | null;
    quote: string;
    rating: number;
    highlight: string | null;
    displayOrder: number;
    isFeatured: boolean;
    isActive: boolean;
  };
};

export function FeedbackForm({ action, feedback }: FeedbackFormProps) {
  const isEditing = Boolean(feedback);
  const rating = feedback?.rating ?? 5;

  return (
    <form action={action} className="grid gap-6">
      <div className="flex items-center gap-3">
        <Button
          href="/admin/feedback"
          prefix={<ArrowLeft className="h-4 w-4" />}
          size="sm"
          variant="ghost"
        >
          {t("common.back")}
        </Button>
        <h1 className="text-xl font-black">
          {isEditing ? t("admin.feedback.edit") : t("admin.feedback.add")}
        </h1>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.feedback.content")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field htmlFor="customerName" label={t("admin.feedback.customerName")} required>
            <Input
              defaultValue={feedback?.customerName || ""}
              id="customerName"
              name="customerName"
              placeholder={t("admin.feedback.customerNamePlaceholder")}
              required
            />
          </Field>
          <Field htmlFor="customerRole" label={t("admin.feedback.customerRole")}>
            <Input
              defaultValue={feedback?.customerRole || ""}
              id="customerRole"
              name="customerRole"
              placeholder={t("admin.feedback.customerRolePlaceholder")}
            />
          </Field>
        </div>
        <Field htmlFor="quote" label={t("admin.feedback.quote")} required>
          <Textarea
            className="min-h-36"
            defaultValue={feedback?.quote || ""}
            id="quote"
            name="quote"
            placeholder={t("admin.feedback.quotePlaceholder")}
            required
            rows={6}
          />
        </Field>
        <Field htmlFor="highlight" label={t("admin.feedback.highlight")}>
          <Input
            defaultValue={feedback?.highlight || ""}
            id="highlight"
            name="highlight"
            placeholder={t("admin.feedback.highlightPlaceholder")}
          />
        </Field>
      </div>

      <div className="card grid gap-4 p-6">
        <div>
          <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
            {t("admin.feedback.avatar")}
          </h2>
          <p className="subtle mt-2 text-sm">{t("admin.feedback.avatarHint")}</p>
        </div>

        {feedback?.avatarUrl ? (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={feedback.customerName}
              className="h-14 w-14 rounded-full object-cover"
              src={feedback.avatarUrl}
            />
            <p className="subtle text-xs font-bold">{t("admin.feedback.currentAvatar")}</p>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field htmlFor="avatar" label={t("admin.feedback.avatarFile")}>
            <label
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-sm font-bold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              htmlFor="avatar"
            >
              <ImagePlus className="h-4 w-4" />
              {t("admin.feedback.avatarFile")}
            </label>
            <input accept="image/*" className="sr-only" id="avatar" name="avatar" type="file" />
          </Field>
          <Field htmlFor="avatarUrl" label={t("admin.feedback.avatarUrl")}>
            <Input
              defaultValue={feedback?.avatarUrl || ""}
              id="avatarUrl"
              name="avatarUrl"
              placeholder={t("admin.feedback.avatarUrlPlaceholder")}
            />
          </Field>
        </div>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.feedback.settings")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field htmlFor="rating" label={t("admin.feedback.rating")}>
            <Select defaultValue={String(rating)} id="rating" name="rating">
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} / 5
                </option>
              ))}
            </Select>
            <RatingStars className="mt-1" rating={rating} />
          </Field>
          <Field htmlFor="displayOrder" label={t("admin.feedback.displayOrder")}>
            <Input
              defaultValue={feedback?.displayOrder ?? 0}
              id="displayOrder"
              name="displayOrder"
              type="number"
            />
          </Field>
          <label className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm">
            <input
              defaultChecked={feedback?.isFeatured ?? true}
              name="isFeatured"
              type="checkbox"
            />
            <span>
              <b>{t("admin.feedback.featured")}</b>
              <span className="subtle block text-xs">
                {t("admin.feedback.featuredDescription")}
              </span>
            </span>
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm">
            <input defaultChecked={feedback?.isActive ?? true} name="isActive" type="checkbox" />
            <span>
              <b>{t("admin.feedback.active")}</b>
              <span className="subtle block text-xs">{t("admin.feedback.activeDescription")}</span>
            </span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button href="/admin/feedback" variant="ghost">
          {t("common.cancel")}
        </Button>
        <Button type="submit" variant="primary">
          {isEditing ? t("admin.feedback.save") : t("admin.feedback.create")}
        </Button>
      </div>
    </form>
  );
}
