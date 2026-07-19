"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Menu } from "lucide-react";
import clsx from "clsx";
import { t } from "@/lib/i18n";
import { Reveal } from "@/components/motion/Motion";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { ADMIN_CLIENT_STORAGE_KEYS } from "@/lib/constants/admin-client";
import { useAdminPermissionKeys } from "./AdminAccessProvider";
import { AdminNav } from "./AdminNav";

export function AdminShell({ children, title }: { children: React.ReactNode; title: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const permissionKeys = useAdminPermissionKeys();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCollapsed(
        window.localStorage.getItem(ADMIN_CLIENT_STORAGE_KEYS.sidebarCollapsed) === "true",
      );
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (
      window.localStorage.getItem(ADMIN_CLIENT_STORAGE_KEYS.sidebarCollapsed) === String(collapsed)
    ) {
      return;
    }
    window.localStorage.setItem(ADMIN_CLIENT_STORAGE_KEYS.sidebarCollapsed, String(collapsed));
  }, [collapsed, hydrated]);

  return (
    <div
      className={clsx(
        "admin-shell transition-[padding-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        collapsed ? "lg:pl-32" : "lg:pl-[19.5rem]",
      )}
    >
      <AdminNav
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggle={() => setCollapsed((value) => !value)}
        permissionKeys={permissionKeys}
      />
      <main className="max-w-full min-w-0 overflow-x-hidden p-4 pt-5 md:p-8 lg:p-7">
        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              aria-label="Buka menu admin"
              className="border-line bg-card/80 shadow-sm lg:hidden"
              onClick={() => setMobileOpen(true)}
              prefix={<Menu className="h-4 w-4" />}
              size="icon"
              variant="secondary"
            />
            <h1 className="min-w-0 text-2xl leading-tight font-black md:text-3xl">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              href="/"
              size="sm"
              variant="secondary"
              prefix={<ExternalLink className="h-4 w-4" />}
            >
              {t("nav.viewWebsite")}
            </Button>
          </div>
        </Reveal>
        <Reveal className="max-w-full min-w-0" delay={0.08}>
          {children}
        </Reveal>
      </main>
    </div>
  );
}
