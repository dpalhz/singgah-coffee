"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const navGroups = [
  {
    label: "Utama",
    items: [
      { label: "Beranda", href: "/" },
      { label: t("nav.menu"), href: "/menu" },
      { label: t("nav.liveMusic"), href: "/live-music" },
      { label: t("nav.events"), href: "/events" },
      { label: t("nav.reservation"), href: "/reservation" },
      { label: t("nav.contact"), href: "/contact" },
    ],
  },
  {
    label: "Jelajah",
    items: [
      { label: "Work Space", href: "/work-space" },
      { label: "Promo", href: "/promos" },
      { label: t("nav.gallery"), href: "/gallery" },
      { label: t("map.eyebrow"), href: "/map" },
    ],
  },
  {
    label: "Bantuan",
    items: [{ label: t("faq.eyebrow"), href: "/faq" }],
  },
] as const;

const desktopPrimaryNav = navGroups[0].items.filter(({ href }) => href !== "/");
const desktopMoreGroups = navGroups.slice(1);

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!moreOpen) return;

    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-public-more-menu]")) setMoreOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [moreOpen]);

  const moreActive = desktopMoreGroups.some((group) =>
    group.items.some(({ href }) => href === pathname),
  );

  return (
    <header className="border-line bg-page/90 sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="container-page flex min-h-[4.5rem] items-center justify-between gap-4 py-3">
        <Link href="/" className="shrink-0 text-2xl font-black" onClick={() => setOpen(false)}>
          {t("brand.short")}
          <span className="text-accent">.</span>
        </Link>
        <nav className="text-muted hidden items-center gap-5 text-sm font-semibold lg:flex">
          {desktopPrimaryNav.map(({ label, href }) => (
            <Link
              key={href}
              aria-current={pathname === href ? "page" : undefined}
              href={href}
              className={clsx("hover:text-ink", pathname === href && "text-ink")}
            >
              {label}
            </Link>
          ))}
          <div className="relative" data-public-more-menu>
            <button
              aria-expanded={moreOpen}
              className={clsx(
                "inline-flex items-center gap-1.5 transition hover:text-[var(--foreground)]",
                moreActive && "text-[var(--foreground)]",
              )}
              onClick={() => setMoreOpen((value) => !value)}
              type="button"
            >
              Lainnya
              <ChevronDown className={clsx("h-4 w-4 transition", moreOpen && "rotate-180")} />
            </button>

            {moreOpen ? (
              <div className="border-line bg-card absolute top-full right-0 z-50 mt-3 grid w-64 gap-3 rounded-xl border p-3 text-[var(--foreground)] shadow-xl">
                {desktopMoreGroups.map((group) => (
                  <div key={group.label} className="grid gap-1">
                    <p className="subtle px-3 py-1 text-[11px] font-black tracking-[0.14em] uppercase">
                      {group.label}
                    </p>
                    {group.items.map(({ label, href }) => {
                      const active = pathname === href;

                      return (
                        <Link
                          key={href}
                          aria-current={active ? "page" : undefined}
                          className={clsx(
                            "rounded-lg px-3 py-2 text-sm font-black transition hover:bg-[var(--surface)]",
                            active &&
                              "bg-[color-mix(in_srgb,var(--accent)_12%,white)] text-[var(--accent)]",
                          )}
                          href={href}
                          onClick={() => setMoreOpen(false)}
                        >
                          {label}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </nav>
        <div className="flex items-center gap-2">
          <Button className="hidden sm:inline-flex" href="/reservation" size="sm" variant="primary">
            {t("nav.bookWa")}
          </Button>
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
              <Link href="/" className="text-2xl font-black" onClick={() => setOpen(false)}>
                {t("brand.short")}
                <span className="text-accent">.</span>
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
              {navGroups.map((group) => (
                <div key={group.label} className="grid gap-1">
                  <p className="subtle px-4 text-[11px] font-black tracking-[0.14em] uppercase">
                    {group.label}
                  </p>
                  {group.items.map(({ label, href }) => {
                    const active = pathname === href;

                    return (
                      <Link
                        key={href}
                        aria-current={active ? "page" : undefined}
                        className={clsx(
                          "rounded-xl px-4 py-3 text-base font-black transition hover:bg-[var(--surface)]",
                          active
                            ? "bg-[color-mix(in_srgb,var(--accent)_12%,white)] text-[var(--accent)]"
                            : "text-[var(--foreground)]",
                        )}
                        href={href}
                        onClick={() => setOpen(false)}
                      >
                        {label}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="border-line border-t p-4">
              <Button fullWidth href="/reservation" variant="primary">
                {t("nav.bookWa")}
              </Button>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
