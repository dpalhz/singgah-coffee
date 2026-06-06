"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gauge, KeyRound, Layers3, ScrollText, ShieldCheck, Users } from "lucide-react";
import clsx from "clsx";
import { t } from "@/lib/i18n";

const items = [
  { label: t("admin.rbac.nav.summary"), href: "/admin/rbac", icon: Gauge },
  { label: t("admin.rbac.nav.roles"), href: "/admin/rbac/roles", icon: ShieldCheck },
  { label: t("admin.rbac.nav.permissions"), href: "/admin/rbac/permissions", icon: KeyRound },
  { label: t("admin.rbac.nav.modules"), href: "/admin/rbac/modules", icon: Layers3 },
  { label: t("admin.rbac.nav.userAssignments"), href: "/admin/rbac/user-assignments", icon: Users },
  { label: t("admin.rbac.nav.auditLogs"), href: "/admin/rbac/audit-logs", icon: ScrollText },
] as const;

export function RbacSectionNav() {
  const pathname = usePathname();

  return (
    <nav className="border-line flex gap-1 overflow-x-auto rounded-xl border bg-[color-mix(in_srgb,var(--surface)_72%,var(--card))] p-1">
      {items.map(({ label, href, icon: Icon }) => {
        const active = href === "/admin/rbac" ? pathname === href : pathname.startsWith(href);

        return (
          <Link
            className={clsx(
              "relative inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-black transition",
              active
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm ring-1 ring-[color-mix(in_srgb,var(--accent)_32%,var(--line))]"
                : "text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--foreground)]",
            )}
            href={href}
            key={href}
          >
            <Icon className={clsx("h-4 w-4", active && "text-[var(--accent)]")} />
            {label}
            {active ? (
              <span className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-[var(--accent)]" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
