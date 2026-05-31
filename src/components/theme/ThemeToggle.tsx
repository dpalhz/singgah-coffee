"use client";

import { Moon, Sun } from "lucide-react";
import clsx from "clsx";
import { toggleThemeMode, useThemeMode } from "@/stores/theme-store";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useThemeMode();
  const isDark = theme === "dark";
  const label = isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap";

  return (
    <button
      aria-checked={isDark}
      aria-label={label}
      className={clsx(
        "relative inline-flex h-10 w-[4.75rem] shrink-0 cursor-pointer items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_84%,var(--surface))] p-1 text-[var(--muted)] shadow-[0_8px_24px_var(--shadow)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[color-mix(in_srgb,var(--accent)_35%,var(--line))] hover:shadow-[0_10px_30px_var(--shadow)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
        className,
      )}
      onClick={toggleThemeMode}
      role="switch"
      title={label}
      type="button"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none grid w-full grid-cols-2 place-items-center"
      >
        <Sun
          className={clsx(
            "h-4 w-4 transition-all duration-300",
            isDark ? "text-[var(--muted)] opacity-55" : "text-[#b76c22] opacity-35",
          )}
        />
        <Moon
          className={clsx(
            "h-4 w-4 transition-all duration-300",
            isDark ? "text-[var(--gold)] opacity-35" : "text-[var(--muted)] opacity-70",
          )}
        />
      </span>
      <span
        aria-hidden="true"
        className={clsx(
          "absolute top-1 left-1 grid h-8 w-8 place-items-center rounded-full bg-[linear-gradient(135deg,var(--accent-warm),var(--gold))] text-[var(--primary-foreground)] shadow-[0_8px_18px_color-mix(in_srgb,var(--accent)_28%,transparent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isDark && "translate-x-9",
        )}
      >
        {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </span>
    </button>
  );
}
