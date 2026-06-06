"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  CircleHelp,
  DoorOpen,
  Eye,
  Images,
  LayoutTemplate,
  LayoutGrid,
  LogOut,
  MessageSquareQuote,
  Music4,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  UtensilsCrossed,
  X,
} from "lucide-react";
import clsx from "clsx";
import { SinggahLogo } from "@/components/brand/SinggahLogo";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";

const items = [
  { label: t("nav.dashboard"), href: "/admin/dashboard", icon: LayoutGrid },
  { label: t("nav.menu"), href: "/admin/menu", icon: UtensilsCrossed },
  { label: t("nav.liveMusic"), href: "/admin/live-music", icon: Music4 },
  { label: t("nav.events"), href: "/admin/events", icon: CalendarDays },
  { label: t("nav.reservation"), href: "/admin/reservations", icon: ChartNoAxesColumn },
  { label: t("nav.rooms"), href: "/admin/rooms", icon: DoorOpen },
  { label: t("gallery.eyebrow"), href: "/admin/gallery", icon: Images },
  { label: t("admin.feedback.navLabel"), href: "/admin/feedback", icon: MessageSquareQuote },
  { label: t("faq.eyebrow"), href: "/admin/faq", icon: CircleHelp },
  { label: t("admin.landing.navLabel"), href: "/admin/landing", icon: LayoutTemplate },
  { label: t("admin.panels.navLabel"), href: "/admin/panels", icon: Eye },
  { label: t("nav.adminAccess"), href: "/admin/rbac", icon: ShieldCheck },
  { label: t("nav.settings"), href: "/admin/settings", icon: Settings },
  { label: t("nav.guide"), href: "/admin/guide", icon: BookOpen },
] as const;

export function AdminNav({
  collapsed,
  mobileOpen,
  onCloseMobile,
  onToggle,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggle: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      <button
        aria-label={t("nav.closeAdminMenu")}
        className={clsx(
          "fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onCloseMobile}
        type="button"
      />
      <aside
        className={clsx(
          "border-line fixed inset-y-0 left-0 z-50 w-72 border-r bg-[var(--card)] p-3 text-[var(--foreground)] shadow-[0_24px_80px_var(--shadow)] transition-[width,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:inset-y-3 lg:left-3 lg:rounded-2xl lg:border lg:shadow-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          collapsed ? "lg:w-24" : "lg:w-72",
        )}
      >
        <div className="flex h-full min-h-0 flex-col">
          <div className={clsx("flex items-center justify-between gap-2", collapsed && "lg:gap-1")}>
            <Link
              href="/admin/dashboard"
              onClick={onCloseMobile}
              className={clsx(
                "group flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-2 transition hover:bg-[var(--surface)]",
                collapsed && "lg:flex-none lg:gap-0 lg:px-0",
              )}
            >
              <SinggahLogo
                className={clsx(collapsed && "lg:gap-0")}
                markClassName="h-9 w-9 rounded-xl"
                text={t("brand.admin")}
                textClassName={clsx(
                  "text-sm text-[var(--foreground)] transition-[max-width,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  collapsed
                    ? "lg:max-w-0 lg:translate-x-1 lg:opacity-0"
                    : "max-w-44 translate-x-0 opacity-100",
                )}
                withDot={false}
              />
            </Link>

            <Button
              aria-label={t("nav.closeAdminMenu")}
              onClick={onCloseMobile}
              prefix={<X className="h-4 w-4" />}
              size="icon"
              variant="ghost"
              className="shrink-0 text-[var(--muted)] hover:bg-[var(--surface)] lg:hidden"
            />
            <Button
              aria-label={collapsed ? t("nav.expandSidebar") : t("nav.collapseSidebar")}
              onClick={onToggle}
              prefix={
                collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )
              }
              size="icon"
              variant="ghost"
              className="hidden shrink-0 text-[var(--muted)] hover:bg-[var(--surface)] lg:inline-flex lg:h-8 lg:w-8"
            />
          </div>

          <nav className="mt-5 grid min-h-0 flex-1 content-start gap-1.5 overflow-y-auto pr-1">
            {items.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onCloseMobile}
                  className={clsx(
                    "group relative flex min-h-10 items-center rounded-xl px-2.5 text-sm font-semibold transition-[background,color,box-shadow,transform] duration-200",
                    collapsed ? "lg:justify-center lg:px-0" : "gap-3",
                    active
                      ? "bg-[var(--surface)] text-[var(--foreground)] shadow-sm ring-1 ring-[var(--line)]"
                      : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]",
                  )}
                  title={collapsed ? label : undefined}
                >
                  <Icon
                    className={clsx(
                      "h-4 w-4 shrink-0 transition-colors",
                      active
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted)] group-hover:text-[var(--foreground)]",
                    )}
                  />
                  <span
                    className={clsx(
                      "min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      collapsed
                        ? "lg:max-w-0 lg:translate-x-1 lg:opacity-0"
                        : "max-w-44 translate-x-0 opacity-100",
                    )}
                  >
                    {label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="border-line mt-auto border-t pt-3">
            <Button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              prefix={<LogOut className="h-4 w-4" />}
              size="sm"
              variant="ghost"
              className={clsx(
                "w-full text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)] [&>span:first-child]:w-4 [&>span:first-child]:justify-center",
                collapsed
                  ? "justify-start lg:h-10 lg:justify-center lg:gap-0 lg:px-0"
                  : "justify-start px-2.5",
              )}
              aria-label={t("nav.logout")}
              title={collapsed ? t("nav.logout") : undefined}
            >
              <span
                className={clsx(
                  "min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  collapsed
                    ? "lg:max-w-0 lg:translate-x-1 lg:opacity-0"
                    : "max-w-32 translate-x-0 opacity-100",
                )}
              >
                {t("nav.logout")}
              </span>
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
