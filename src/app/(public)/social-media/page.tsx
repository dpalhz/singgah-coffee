import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { HoverLift, Stagger, StaggerItem } from "@/components/motion/Motion";
import { SocialIcon } from "@/components/site/SocialIcon";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  await requirePublicPanel("socialMedia");
  const data = await db.socialLink.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <>
      <PageHero eyebrow={t("social.eyebrow")} title={t("social.title")} />
      <Stagger className="container-page public-grid-three grid gap-4 sm:gap-5 pb-12">
        {data.map((s) => (
          <StaggerItem key={s.id}>
            <HoverLift className="h-full">
              <a
                href={s.url}
                target="_blank"
                className="card-premium flex min-h-48 flex-col justify-between p-8"
              >
                <div>
                  <div className="mb-5 grid size-12 place-items-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-strong)] text-[var(--primary-foreground)] shadow-lg">
                    <SocialIcon platform={s.platform} className="size-6" />
                  </div>
                  <h2 className="text-3xl font-black">{s.platform}</h2>
                  <p className="subtle mt-2">{s.username}</p>
                </div>
                <p className="mt-6 font-bold text-[var(--accent)]">
                  {t("social.open")} {s.platform} →
                </p>
              </a>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
