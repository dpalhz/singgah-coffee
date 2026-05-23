import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
          Kembali
        </Button>
        <h1 className="text-xl font-black">
          {isEditing ? t("admin.faq.edit") : t("admin.faq.add")}
        </h1>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.faq.content")}
        </h2>
        <div>
          <label className="label" htmlFor="question">
            {t("admin.faq.questionRequired")}
          </label>
          <input
            className="input"
            defaultValue={faq?.question || ""}
            id="question"
            name="question"
            placeholder={t("admin.faq.questionPlaceholder")}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="answer">
            {t("admin.faq.answerRequired")}
          </label>
          <textarea
            className="input min-h-36 resize-y"
            defaultValue={faq?.answer || ""}
            id="answer"
            name="answer"
            placeholder={t("admin.faq.answerPlaceholder")}
            required
            rows={6}
          />
        </div>
      </div>

      <div className="card grid gap-4 p-6">
        <h2 className="text-sm font-black tracking-[0.12em] text-[var(--muted)] uppercase">
          {t("admin.faq.settings")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="displayOrder">
              {t("admin.faq.displayOrder")}
            </label>
            <input
              className="input"
              defaultValue={faq?.displayOrder ?? 0}
              id="displayOrder"
              name="displayOrder"
              type="number"
            />
          </div>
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
