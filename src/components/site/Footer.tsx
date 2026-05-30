import Link from "next/link";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { getPublicPanels } from "@/lib/public-panels";
import { SinggahLogo } from "@/components/brand/SinggahLogo";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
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
    <footer className="mt-16 bg-[var(--primary-strong)] text-white">
      <div className="container-page py-12">
        <Stagger className="public-footer-grid grid gap-8">
          <StaggerItem>
            <SinggahLogo
              className="max-w-xs"
              markClassName="h-12 w-12 rounded-2xl bg-white/10 text-white shadow-none ring-1 ring-white/10"
              text={setting?.siteName ?? t("brand.short")}
              textClassName="text-xl text-white"
            />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/50">
              {setting?.footerText ?? t("home.title")}
            </p>
          </StaggerItem>

          <StaggerItem className="grid gap-2 text-sm">
            <p className="mb-1 text-[10px] font-bold tracking-[0.15em] text-white/30 uppercase">
              Menu
            </p>
            {footerLinks.map((panel) => (
              <Link
                href={panel.href}
                key={panel.key}
                className="w-fit text-white/60 transition hover:text-white"
              >
                {panel.label}
              </Link>
            ))}
          </StaggerItem>

          <StaggerItem>
            <p className="mb-3 text-[10px] font-bold tracking-[0.15em] text-white/30 uppercase">
              Social
            </p>
            <div className="flex flex-wrap gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.platform}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-white/25 hover:bg-white/5 hover:text-white"
                >
                  <SocialIcon platform={s.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </StaggerItem>
        </Stagger>
      </div>

      <div className="border-t border-white/8">
        <div className="container-page py-5 text-center text-[11px] text-white/30">
          © {new Date().getFullYear()} {setting?.siteName ?? t("brand.short")}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
