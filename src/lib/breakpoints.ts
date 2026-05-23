export const DEVICE_BREAKPOINTS = {
  mobileMax: 639,
  tabletMin: 640,
  tabletMax: 1023,
  desktopMin: 1024,
} as const;

export type DeviceBreakpoint = "mobile" | "tablet" | "desktop";

export function getDeviceBreakpoint(width: number): DeviceBreakpoint {
  if (width <= DEVICE_BREAKPOINTS.mobileMax) return "mobile";
  if (width <= DEVICE_BREAKPOINTS.tabletMax) return "tablet";
  return "desktop";
}
