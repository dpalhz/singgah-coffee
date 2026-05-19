import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const nav = [
  { label: t("nav.menu"), href: "/menu" },
  { label: t("nav.liveMusic"), href: "/live-music" },
  { label: t("nav.events"), href: "/events" },
  { label: t("nav.reservation"), href: "/reservation" },
  { label: t("nav.contact"), href: "/contact" },
] as const;

export function Header() {
  return (
    <header className="border-line bg-page/90 sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="container-page flex min-h-[4.5rem] items-center justify-between gap-4 py-3">
        <Link href="/" className="shrink-0 text-2xl font-black">
          {t("brand.short")}
          <span className="text-accent">.</span>
        </Link>
        <nav className="text-muted hidden items-center gap-5 text-sm font-semibold lg:flex">
          {nav.map(({ label, href }) => (
            <Link key={href} href={href} className="hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <Button href="/reservation" size="sm" variant="primary">
          {t("nav.bookWa")}
        </Button>
      </div>
    </header>
  );
}
