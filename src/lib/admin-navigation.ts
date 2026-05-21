const DEFAULT_ADMIN_RETURN_PATH = "/admin/dashboard";

export function adminReturnHref(pathname: string, returnTo = DEFAULT_ADMIN_RETURN_PATH) {
  const params = new URLSearchParams({ returnTo });
  return `${pathname}?${params.toString()}`;
}

export function getAdminReturnTo(
  searchParams: Record<string, string | string[] | undefined>,
  fallback: string,
  referrer?: string | null,
) {
  const value = searchParams.returnTo;
  const returnTo = Array.isArray(value) ? value[0] : value;
  const safeReturnTo = sanitizeAdminPath(returnTo);
  if (safeReturnTo) return safeReturnTo;

  const safeReferrer = getAdminPathFromReferrer(referrer);
  if (safeReferrer) return safeReferrer;

  return fallback;
}

function getAdminPathFromReferrer(referrer?: string | null) {
  if (!referrer) return null;

  try {
    const url = new URL(referrer);
    return sanitizeAdminPath(`${url.pathname}${url.search}`);
  } catch {
    return sanitizeAdminPath(referrer);
  }
}

function sanitizeAdminPath(value?: string | null) {
  if (!value) return null;
  if (!value.startsWith("/admin/")) return null;
  if (value.startsWith("/admin/login")) return null;
  if (value.includes("//")) return null;
  return value;
}
