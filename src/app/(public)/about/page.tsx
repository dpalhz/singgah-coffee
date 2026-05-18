import Image from "next/image";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { RevealSection } from "@/components/motion/Motion";
import { PageHero } from "@/components/site/PageHero";

export default async function Page() {
  const about = await db.aboutContent.findFirst({ where: { isActive: true } });
  return (
    <>
      <PageHero
        eyebrow={t("about.eyebrow")}
        title={about?.title ?? t("about.title")}
        description={about?.content}
      />
      <RevealSection className="container-page">
        <div className="card relative h-[320px] overflow-hidden sm:h-[440px] md:h-[520px]">
          {about?.imageUrl && (
            <Image src={about.imageUrl} alt={about.title} fill className="object-cover" />
          )}
        </div>
      </RevealSection>
    </>
  );
}
