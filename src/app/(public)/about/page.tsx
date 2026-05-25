import Image from "next/image";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePublicPanel } from "@/lib/public-panels";
import { RevealSection } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  await requirePublicPanel("about");
  const about = await db.aboutContent.findFirst({ where: { isActive: true } });
  return (
    <>
      <PageHero
        eyebrow={t("about.eyebrow")}
        title={about?.title ?? t("about.title")}
        description={about?.content}
      />
      <RevealSection className="container-page pb-12">
        <div className="card-premium public-media-tall relative overflow-hidden">
          {about?.imageUrl && (
            <Image src={about.imageUrl} alt={about.title} fill className="object-cover" />
          )}
        </div>
      </RevealSection>
    </>
  );
}
