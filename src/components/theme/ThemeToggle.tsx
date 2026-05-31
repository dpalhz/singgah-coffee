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
      className={clsx("theme-toggle", className)}
      onClick={toggleThemeMode}
      role="switch"
      title={label}
      type="button"
    >
      <Sun aria-hidden="true" className="theme-toggle__icon theme-toggle__icon--sun" />
      <Moon aria-hidden="true" className="theme-toggle__icon theme-toggle__icon--moon" />
      <span aria-hidden="true" className="theme-toggle__thumb">
        <Sun className="theme-toggle__thumb-icon theme-toggle__thumb-icon--sun" />
        <Moon className="theme-toggle__thumb-icon theme-toggle__thumb-icon--moon" />
      </span>
    </button>
  );
}
