"use client";

import { useSyncExternalStore } from "react";
import { isThemeMode, THEME_STORAGE_KEY, type ThemeMode } from "@/lib/theme";

const listeners = new Set<() => void>();

function canUseDOM() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function getSystemTheme(): ThemeMode {
  if (!canUseDOM()) return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(): ThemeMode | null {
  if (!canUseDOM()) return null;

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(storedTheme) ? storedTheme : null;
  } catch {
    return null;
  }
}

function resolveTheme(): ThemeMode {
  return readStoredTheme() ?? getSystemTheme();
}

function applyTheme(theme: ThemeMode) {
  if (!canUseDOM()) return;

  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

function emitThemeChange() {
  listeners.forEach((listener) => listener());
}

let currentTheme: ThemeMode = canUseDOM() ? resolveTheme() : "light";

function commitTheme(theme: ThemeMode, { persist = true }: { persist?: boolean } = {}) {
  currentTheme = theme;
  applyTheme(theme);

  if (persist && canUseDOM()) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // The DOM class still updates even when storage is unavailable.
    }
  }

  emitThemeChange();
}

export function initializeThemeStore() {
  if (!canUseDOM()) return () => {};

  commitTheme(resolveTheme(), { persist: false });

  const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
  const handleSystemThemeChange = () => {
    if (readStoredTheme()) return;
    commitTheme(getSystemTheme(), { persist: false });
  };
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    commitTheme(resolveTheme(), { persist: false });
  };

  mediaQuery?.addEventListener("change", handleSystemThemeChange);
  window.addEventListener("storage", handleStorageChange);

  return () => {
    mediaQuery?.removeEventListener("change", handleSystemThemeChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}

export function setThemeMode(theme: ThemeMode) {
  commitTheme(theme);
}

export function toggleThemeMode() {
  setThemeMode(currentTheme === "dark" ? "light" : "dark");
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getThemeSnapshot() {
  return currentTheme;
}

export function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

export function useThemeMode() {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
}
