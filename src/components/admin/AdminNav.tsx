"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  CalendarDays,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  LogOut,
  Music4,
  Settings,
  UtensilsCrossed,
} from "lucide-react";
import clsx from "clsx";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";

const items = [
  { label: t("nav.dashboard"), href: "/admin/dashboard", icon: LayoutGrid },
  { label: t("nav.menu"), href: "/admin/menu", icon: UtensilsCrossed },
  { label: t("nav.liveMusic"), href: "/admin/live-music", icon: Music4 },
  { label: t("nav.events"), href: "/admin/events", icon: CalendarDays },
  { label: t("nav.reservation"), href: "/admin/reservations", icon: ChartNoAxesColumn },
  { label: t("nav.settings"), href: "/admin/settings", icon: Settings },
] as const;

export function AdminNav({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      className={clsx(
        "border-line bg-primary-strong fixed inset-y-0 left-0 z-40 hidden border-r p-4 text-white transition-[width,padding] duration-300 ease-in-out lg:block",
        collapsed ? "w-24" : "w-72",
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className={clsx(
              "block overflow-hidden text-2xl font-black whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out",
              collapsed ? "max-w-0 -translate-x-2 opacity-0" : "max-w-52 translate-x-0 opacity-100",
            )}
          >
            {t("brand.admin")}
          </Link>
          <Button
            aria-label={collapsed ? "Lebarkan sidebar" : "Kecilkan sidebar"}
            onClick={onToggle}
            prefix={collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            size="icon"
            variant="ghost"
            className="shrink-0 text-white hover:bg-white/10"
          />
        </div>

        <nav className="mt-8 grid gap-2">
          {items.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "relative flex items-center rounded-xl px-3 py-3 text-sm font-bold transition",
                  collapsed ? "justify-center" : "gap-3",
                  active
                    ? "bg-[color:color-mix(in_srgb,white_92%,var(--accent)_8%)] text-[color:color-mix(in_srgb,var(--primary-strong)_84%,black)] shadow-[0_14px_28px_rgba(0,0,0,0.16)]"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
                title={collapsed ? label : undefined}
              >
                {active ? (
                  <span className="absolute top-1/2 left-1 h-8 w-1 -translate-y-1/2 rounded-full bg-[var(--accent)]" />
                ) : null}
                <Icon
                  className={clsx(
                    "h-4 w-4 shrink-0 transition-colors",
                    active ? "text-[var(--accent)]" : "text-current",
                  )}
                />
                <span
                  className={clsx(
                    "min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform,color] duration-300 ease-in-out",
                    collapsed ? "max-w-0 translate-x-1 opacity-0" : "max-w-40 translate-x-0 opacity-100",
                    active ? "text-[var(--primary-strong)]" : "text-inherit",
                  )}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4">
          <Button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            prefix={<LogOut className="h-4 w-4" />}
            size={collapsed ? "icon" : "sm"}
            variant="ghost"
            className={clsx(
              "w-full text-white hover:bg-white/10 hover:text-white",
              collapsed ? "justify-center" : "justify-start",
            )}
            aria-label={t("nav.logout")}
            title={collapsed ? t("nav.logout") : undefined}
          >
            <span
              className={clsx(
                "min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out",
                collapsed ? "max-w-0 translate-x-1 opacity-0" : "max-w-32 translate-x-0 opacity-100",
              )}
            >
              {t("nav.logout")}
            </span>
          </Button>
        </div>
      </div>
    </aside>
  );
}
