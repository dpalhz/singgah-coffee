import Link from "next/link";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { getPublicPanels } from "@/lib/public-panels";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { SocialIcon } from "./SocialIcon";

export async function Footer() {
  const [setting, socials, panels] = await Promise.all([
    db.siteSetting.findFirst(),
    db.socialLink.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    getPublicPanels(),
  ]);
  const footerLinks = panels
    .filter((panel) => panel.isEnabled && panel.showInNavbar)
    .filter((panel) => ["menu", "liveMusic", "reservation", "gallery"].includes(panel.key))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <footer className="border-line mt-20 border-t py-10">
      <Stagger className="container-page public-footer-grid grid gap-8">
        <StaggerItem>
          <div className="text-2xl font-black">{setting?.siteName ?? t("brand.short")}</div>
          <p className="subtle mt-3 max-w-sm">{setting?.footerText ?? t("home.title")}</p>
        </StaggerItem>
        <StaggerItem className="grid gap-2 text-sm font-semibold">
          {footerLinks.map((panel) => (
            <Link href={panel.href} key={panel.key}>
              {panel.label}
            </Link>
          ))}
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
