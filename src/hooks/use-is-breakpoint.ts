"use client";

import { useSyncExternalStore } from "react";

type BreakpointMode = "min" | "max";

function subscribe(callback: () => void) {
  window.addEventListener("resize", callback);
  window.addEventListener("orientationchange", callback);

  return () => {
    window.removeEventListener("resize", callback);
    window.removeEventListener("orientationchange", callback);
  };
}

function getSnapshot() {
  return window.innerWidth;
}

function getServerSnapshot() {
  return undefined;
}

/**
 * Hook to detect whether the current viewport matches a given breakpoint rule.
 * Example:
 *   useIsBreakpoint("max", 768)   // true when width < 768
 *   useIsBreakpoint("min", 1024)  // true when width >= 1024
 */
export function useIsBreakpoint(mode: BreakpointMode = "max", breakpoint = 768) {
  const width = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (typeof width !== "number") return false;

  return mode === "min" ? width >= breakpoint : width < breakpoint;
}
