import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  const data = await db.faq.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero eyebrow={t("faq.eyebrow")} title={t("faq.title")} />
      <Stagger className="container-page grid gap-4">
        {data.map((f) => (
          <StaggerItem key={f.id}>
            <details className="card p-6">
              <summary className="cursor-pointer text-xl font-black">{f.question}</summary>
              <p className="subtle mt-4 leading-7">{f.answer}</p>
            </details>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
