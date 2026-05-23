import Link from "next/link";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { SocialIcon } from "./SocialIcon";

export async function Footer() {
  const setting = await db.siteSetting.findFirst();
  const socials = await db.socialLink.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return (
    <footer className="border-line mt-20 border-t py-10">
      <Stagger className="container-page public-footer-grid grid gap-8">
        <StaggerItem>
          <div className="text-2xl font-black">{setting?.siteName ?? t("brand.short")}</div>
          <p className="subtle mt-3 max-w-sm">{setting?.footerText ?? t("home.title")}</p>
        </StaggerItem>
        <StaggerItem className="grid gap-2 text-sm font-semibold">
          <Link href="/menu">{t("nav.menu")}</Link>
          <Link href="/live-music">{t("nav.liveMusic")}</Link>
          <Link href="/reservation">{t("nav.reservation")}</Link>
          <Link href="/gallery">{t("nav.gallery")}</Link>
        </StaggerItem>
        <StaggerItem className="flex flex-wrap gap-3 sm:justify-end">
          {socials.map((s) => (
            <Button
              key={s.id}
              href={s.url}
              prefix={<SocialIcon platform={s.platform} />}
              size="sm"
              variant="secondary"
              target="_blank"
              aria-label={s.platform}
            >
              <span className="sr-only">{s.platform}</span>
            </Button>
          ))}
        </StaggerItem>
      </Stagger>
    </footer>
  );
}
