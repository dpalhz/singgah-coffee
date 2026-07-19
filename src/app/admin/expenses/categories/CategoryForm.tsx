import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  displayOrder: number;
  isActive: boolean;
};

export function ExpenseCategoryForm({
  action,
  category,
}: {
  action: (formData: FormData) => Promise<void>;
  category?: Category;
}) {
  return (
    <form action={action} className="grid gap-6">
      <div className="flex items-center gap-3">
        <Button
          href="/admin/expenses/categories"
          prefix={<ArrowLeft className="h-4 w-4" />}
          size="sm"
          variant="ghost"
        >
          {t("admin.expenses.back")}
        </Button>
        <h1 className="text-xl font-black">
          {category ? t("admin.expenses.category.edit") : t("admin.expenses.category.add")}
        </h1>
      </div>
      <div className="card grid gap-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field htmlFor="name" label={t("admin.expenses.category.name")} required>
            <Input
              defaultValue={category?.name || ""}
              id="name"
              maxLength={80}
              name="name"
              required
            />
          </Field>
          <Field htmlFor="slug" label={t("admin.expenses.field.slug")}>
            <Input
              defaultValue={category?.slug || ""}
              id="slug"
              maxLength={80}
              name="slug"
              placeholder={t("admin.expenses.form.slugPlaceholder")}
            />
          </Field>
          <Field htmlFor="color" label={t("admin.expenses.field.color")}>
            <Input
              defaultValue={category?.color || "#64748B"}
              id="color"
              name="color"
              type="color"
            />
          </Field>
          <Field htmlFor="displayOrder" label={t("admin.expenses.field.order")}>
            <Input
              defaultValue={category?.displayOrder ?? 0}
              id="displayOrder"
              min={0}
              name="displayOrder"
              type="number"
            />
          </Field>
          <Field
            className="sm:col-span-2"
            htmlFor="description"
            label={t("admin.expenses.field.description")}
          >
            <Textarea
              defaultValue={category?.description || ""}
              id="description"
              maxLength={240}
              name="description"
            />
          </Field>
        </div>
        <label className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm font-bold">
          <input defaultChecked={category?.isActive ?? true} name="isActive" type="checkbox" />{" "}
          {t("admin.expenses.form.categoryActive")}
        </label>
      </div>
      <div className="flex justify-end gap-3">
        <Button href="/admin/expenses/categories" variant="ghost">
          {t("admin.expenses.cancel")}
        </Button>
        <Button prefix={<Save className="h-4 w-4" />} type="submit" variant="primary">
          {t("admin.expenses.save")}
        </Button>
      </div>
    </form>
  );
}
