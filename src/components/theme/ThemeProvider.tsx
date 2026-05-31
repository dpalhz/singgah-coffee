"use client";

import { useEffect } from "react";
import { initializeThemeStore } from "@/stores/theme-store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => initializeThemeStore(), []);

  return children;
}
