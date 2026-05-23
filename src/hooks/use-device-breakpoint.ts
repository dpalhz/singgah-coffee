"use client";

import { useSyncExternalStore } from "react";
import { DEVICE_BREAKPOINTS, getDeviceBreakpoint, type DeviceBreakpoint } from "@/lib/breakpoints";

type DeviceBreakpointState = {
  device: DeviceBreakpoint | "unknown";
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width?: number;
};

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

export function useDeviceBreakpoint(): DeviceBreakpointState {
  const width = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (typeof width !== "number") {
    return {
      device: "unknown",
      isMobile: false,
      isTablet: false,
      isDesktop: false,
      width: undefined,
    };
  }

  const device = getDeviceBreakpoint(width);

  return {
    device,
    isMobile: device === "mobile",
    isTablet: device === "tablet",
    isDesktop: device === "desktop",
    width,
  };
}

export function useIsMobile() {
  return useDeviceBreakpoint().isMobile;
}

export function useIsTablet() {
  return useDeviceBreakpoint().isTablet;
}

export function useIsDesktop() {
  return useDeviceBreakpoint().isDesktop;
}

export { DEVICE_BREAKPOINTS };
