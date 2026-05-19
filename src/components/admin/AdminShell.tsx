"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import clsx from "clsx";
import { t } from "@/lib/i18n";
import { Reveal } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { AdminNav } from "./AdminNav";

const SIDEBAR_STATE_KEY = "singgah-admin-sidebar-collapsed";

export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarPreferenceLoaded, setSidebarPreferenceLoaded] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setCollapsed(window.localStorage.getItem(SIDEBAR_STATE_KEY) === "true");
      setSidebarPreferenceLoaded(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!sidebarPreferenceLoaded) return;
    if (window.localStorage.getItem(SIDEBAR_STATE_KEY) === String(collapsed)) return;
    window.localStorage.setItem(SIDEBAR_STATE_KEY, String(collapsed));
  }, [collapsed, sidebarPreferenceLoaded]);

  return (
    <div
      className={clsx(
        "admin-shell transition-[padding-left] duration-300 ease-in-out",
        collapsed ? "lg:pl-24" : "lg:pl-72",
      )}
    >
      <AdminNav collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <main className="p-5 md:p-8">
        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black">{title}</h1>
          <Button href="/" size="sm" variant="secondary" prefix={<ExternalLink className="h-4 w-4" />}>
            {t("nav.viewWebsite")}
          </Button>
        </Reveal>
        <Reveal delay={0.08}>{children}</Reveal>
      </main>
    </div>
  );
}
