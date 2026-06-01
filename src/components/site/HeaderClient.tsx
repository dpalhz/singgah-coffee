"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import clsx from "clsx";
import { SinggahLogo } from "@/components/brand/SinggahLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

type HeaderNavItem = {
  label: string;
  href: string;
};

type HeaderNavGroup = {
  label: string;
  items: HeaderNavItem[];
  groups: HeaderNavGroup[];
};

function groupHasActiveItem(group: HeaderNavGroup, pathname: string): boolean {
  return (
    group.items.some(({ href }) => href === pathname) ||
    group.groups.some((child) => groupHasActiveItem(child, pathname))
  );
}

function DesktopGroupContent({
  group,
  onNavigate,
  pathname,
  depth = 0,
}: {
  group: HeaderNavGroup;
  onNavigate: () => void;
  pathname: string;
  depth?: number;
}) {
  return (
    <div className={clsx("grid gap-1", depth > 0 && "border-line border-l pl-3")}>
      {depth > 0 ? (
        <p className="subtle px-3 py-1 text-[11px] font-black tracking-[0.14em] uppercase">
          {group.label}
        </p>
      ) : null}

      {group.items.map(({ label, href }) => {
        const active = pathname === href;

        return (
          <Link
            key={href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "rounded-lg px-3 py-2 text-sm font-black transition hover:bg-[var(--surface)]",
              active && "bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))] text-[var(--accent)]",
            )}
            href={href}
            onClick={onNavigate}
          >
            {label}
          </Link>
        );
      })}

      {group.groups.map((child) => (
        <DesktopGroupContent
          depth={depth + 1}
          group={child}
          key={child.label}
          onNavigate={onNavigate}
          pathname={pathname}
        />
      ))}
    </div>
  );
}

function MobileGroupContent({
  group,
  onNavigate,
  pathname,
  depth = 0,
}: {
  group: HeaderNavGroup;
  onNavigate: () => void;
  pathname: string;
  depth?: number;
}) {
  return (
    <div className={clsx("grid gap-1", depth > 0 && "border-line ml-4 border-l pl-3")}>
      {group.label ? (
        <p className="subtle px-4 text-[11px] font-black tracking-[0.14em] uppercase">
          {group.label}
        </p>
      ) : null}
      {group.items.map(({ label, href }) => {
        const active = pathname === href;

        return (
          <Link
            key={href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "rounded-xl px-4 py-3 text-base font-black transition hover:bg-[var(--surface)]",
              active
                ? "bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))] text-[var(--accent)]"
                : "text-[var(--foreground)]",
            )}
            href={href}
            onClick={onNavigate}
          >
            {label}
          </Link>
        );
      })}
      {group.groups.map((child) => (
        <MobileGroupContent
          depth={depth + 1}
          group={child}
          key={child.label}
          onNavigate={onNavigate}
          pathname={pathname}
        />
      ))}
    </div>
  );
}

export function HeaderClient({
  navGroups,
  reservationEnabled,
}: {
  navGroups: HeaderNavGroup[];
  reservationEnabled: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const directNavGroups = navGroups.filter((group) => !group.label);
  const dropdownGroups = navGroups.filter((group) => group.label);
  const mobileNavGroups = navGroups.length
    ? [
        {
          label: "",
          items: [{ label: t("nav.home"), href: "/" }],
          groups: [],
        },
        ...navGroups,
      ]
    : [{ label: "", items: [{ label: t("nav.home"), href: "/" }], groups: [] }];

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!openGroup) return;

    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-public-nav-menu]")) setOpenGroup(null);
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [openGroup]);

  return (
    <header className="bg-page/80 sticky top-0 z-40 border-b border-[var(--line)] backdrop-blur-2xl backdrop-saturate-150">
      <div className="container-page flex min-h-[4.5rem] items-center justify-between gap-4 py-3">
        <Link
          aria-label={`${t("brand.short")} beranda`}
          href="/"
          className="group -ml-1 flex shrink-0 rounded-xl px-1 py-1 transition hover:bg-[var(--surface)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] focus-visible:outline-none"
          onClick={() => setOpen(false)}
        >
          <SinggahLogo
            markClassName="h-10 w-10 transition group-hover:shadow-md"
            textClassName="text-[1.35rem] text-[var(--foreground)]"
          />
        </Link>
        <nav className="text-muted hidden items-center gap-5 text-sm font-semibold lg:flex">
          {directNavGroups.flatMap((group) =>
            group.items.map(({ label, href }) => (
              <Link
                key={href}
                aria-current={pathname === href ? "page" : undefined}
                href={href}
                className={clsx(
                  "relative py-1 transition hover:text-[var(--foreground)]",
                  pathname === href
                    ? "text-[var(--accent)] after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:w-full after:origin-left after:animate-[scaleX_0.3s_ease-out] after:rounded-full after:bg-[var(--accent)]"
                    : "text-[var(--muted)]",
                )}
              >
                {label}
              </Link>
            )),
          )}

          {dropdownGroups.map((group, groupIndex) => {
            const groupOpen = openGroup === group.label;
            const groupActive = groupHasActiveItem(group, pathname);

            return (
              <div className="relative" data-public-nav-menu key={`${group.label}-${groupIndex}`}>
                <button
                  aria-expanded={groupOpen}
                  className={clsx(
                    "inline-flex items-center gap-1.5 transition hover:text-[var(--foreground)]",
                    groupActive && "text-[var(--foreground)]",
                  )}
                  onClick={() =>
                    setOpenGroup((value) => (value === group.label ? null : group.label))
                  }
                  type="button"
                >
                  {group.label}
                  <ChevronDown className={clsx("h-4 w-4 transition", groupOpen && "rotate-180")} />
                </button>

                {groupOpen ? (
                  <div className="border-line bg-card absolute top-full right-0 z-50 mt-3 grid w-64 gap-1 rounded-xl border p-3 text-[var(--foreground)] shadow-xl">
                    <DesktopGroupContent
                      group={group}
                      onNavigate={() => setOpenGroup(null)}
                      pathname={pathname}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {reservationEnabled ? (
            <Button
              className="hidden sm:inline-flex"
              href="/reservation"
              size="sm"
              variant="primary"
            >
              {t("nav.bookWa")}
            </Button>
          ) : null}
          <button
            aria-expanded={open}
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="border-line bg-card grid h-10 w-10 place-items-center rounded-xl border text-[var(--foreground)] transition hover:bg-[var(--surface)] lg:hidden"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Tutup menu navigasi"
            className="absolute inset-0 bg-black/35"
            onClick={() => setOpen(false)}
            type="button"
          />
          <aside className="bg-card border-line absolute top-0 right-0 grid h-dvh w-[min(22rem,calc(100vw-2rem))] grid-rows-[auto_1fr_auto] border-l shadow-2xl">
            <div className="border-line flex min-h-[4.5rem] items-center justify-between border-b px-5">
              <Link
                aria-label={`${t("brand.short")} beranda`}
                href="/"
                className="-ml-1 rounded-xl px-1 py-1 transition hover:bg-[var(--surface)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] focus-visible:outline-none"
                onClick={() => setOpen(false)}
              >
                <SinggahLogo
                  markClassName="h-10 w-10"
                  textClassName="text-[1.35rem] text-[var(--foreground)]"
                />
              </Link>
              <button
                aria-label="Tutup menu navigasi"
                className="grid h-10 w-10 place-items-center rounded-xl transition hover:bg-[var(--surface)]"
                onClick={() => setOpen(false)}
                type="button"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="grid content-start gap-5 overflow-y-auto p-4">
              {mobileNavGroups.map((group, groupIndex) => (
                <MobileGroupContent
                  group={group}
                  key={group.label || `direct-${groupIndex}`}
                  onNavigate={() => setOpen(false)}
                  pathname={pathname}
                />
              ))}
            </nav>

            {reservationEnabled ? (
              <div className="border-line border-t p-4">
                <Button fullWidth href="/reservation" variant="primary">
                  {t("nav.bookWa")}
                </Button>
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </header>
  );
}
