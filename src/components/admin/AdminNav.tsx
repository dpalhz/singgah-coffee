import Link from "next/link";
import { t } from "@/lib/i18n";

const items = [
  { label: t("nav.dashboard"), href: "/admin/dashboard" },
  { label: t("nav.menu"), href: "/admin/menu" },
  { label: t("nav.liveMusic"), href: "/admin/live-music" },
  { label: t("nav.events"), href: "/admin/events" },
  { label: t("nav.reservation"), href: "/admin/reservations" },
  { label: t("nav.settings"), href: "/admin/settings" },
] as const;

export function AdminNav() {
  return (
    <aside className="border-line bg-primary-strong fixed inset-y-0 left-0 hidden w-72 border-r p-5 text-white lg:block">
      <Link href="/" className="block text-2xl font-black">
        {t("brand.admin")}
      </Link>
      <nav className="mt-10 grid gap-2">
        {items.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            className="rounded-lg px-4 py-3 text-sm font-bold text-white/75 hover:bg-white/10 hover:text-white"
          >
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
