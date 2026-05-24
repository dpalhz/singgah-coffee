import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

type FaqFormProps = {
  action: (formData: FormData) => Promise<void>;
  faq?: {
    id: string;
    question: string;
    answer: string;
    displayOrder: number;
    isActive: boolean;
  };
};

export function FaqForm({ action, faq }: FaqFormProps) {
  const isEditing = Boolean(faq);

  return (
    <form action={action} className="grid gap-6">
      <div className="flex items-center gap-3">
        <Button
          href="/admin/faq"
          prefix={<ArrowLeft className="h-4 w-4" />}
          size="sm"
          variant="ghost"
        >
          {t("common.back")}
        </Button>
        <h1 className="text-xl font-black">
          {isEditing ? t("admin.faq.edit") : t("admin.faq.add")}
        </h1>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.faq.content")}
        </h2>
        <Field htmlFor="question" label={t("admin.faq.questionRequired")} required>
          <Input
            defaultValue={faq?.question || ""}
            id="question"
            name="question"
            placeholder={t("admin.faq.questionPlaceholder")}
            required
          />
        </Field>
        <Field htmlFor="answer" label={t("admin.faq.answerRequired")} required>
          <Textarea
            className="min-h-36"
            defaultValue={faq?.answer || ""}
            id="answer"
            name="answer"
            placeholder={t("admin.faq.answerPlaceholder")}
            required
            rows={6}
          />
        </Field>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.faq.settings")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field htmlFor="displayOrder" label={t("admin.faq.displayOrder")}>
            <Input
              defaultValue={faq?.displayOrder ?? 0}
              id="displayOrder"
              name="displayOrder"
              type="number"
            />
          </Field>
          <label className="flex items-center gap-3 self-end rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm">
            <input defaultChecked={faq?.isActive ?? true} name="isActive" type="checkbox" />
            <span>
              <b>{t("admin.faq.active")}</b>
              <span className="subtle block text-xs">{t("admin.faq.activeDescription")}</span>
            </span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button href="/admin/faq" variant="ghost">
          {t("common.cancel")}
        </Button>
        <Button type="submit" variant="primary">
          {isEditing ? t("admin.faq.save") : t("admin.faq.create")}
        </Button>
      </div>
    </form>
  );
}
