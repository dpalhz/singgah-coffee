import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";
import { ChevronDown } from "lucide-react";

export default async function Page() {
  await requirePublicPanel("faq");
  const data = await db.faq.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero eyebrow={t("faq.eyebrow")} title={t("faq.title")} />
      <Stagger className="container-page grid max-w-3xl gap-3 pb-12">
        {data.length ? (
          data.map((f) => (
            <StaggerItem key={f.id}>
              <details className="card-premium group">
                <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-4 p-5 marker:hidden sm:p-6 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 text-lg leading-7 font-black sm:text-xl">
                    {f.question}
                  </span>
                  <span className="border-line grid h-10 w-10 shrink-0 place-items-center rounded-full border bg-[color-mix(in_srgb,var(--surface)_72%,var(--card))] text-[var(--accent)] transition group-open:rotate-180 group-open:bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))]">
                    <ChevronDown className="h-5 w-5" />
                  </span>
                </summary>
                <div className="border-line border-t px-5 py-5 sm:px-6">
                  <p className="subtle max-w-3xl leading-7 whitespace-pre-line">{f.answer}</p>
                </div>
              </details>
            </StaggerItem>
          ))
        ) : (
          <StaggerItem>
            <div className="card p-6 text-center">
              <p className="font-black">{t("faq.empty.title")}</p>
              <p className="subtle mt-2 text-sm">{t("faq.empty.description")}</p>
            </div>
          </StaggerItem>
        )}
      </Stagger>
    </>
  );
}
