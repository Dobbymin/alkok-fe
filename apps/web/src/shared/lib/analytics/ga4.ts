import type { GaEventName, GaEventParamsMap } from "./ga4.types";

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{6,}$/i;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const TOKEN_VALUE_PATTERN = /^(Bearer\s+|eyJ[A-Za-z0-9_-]+\.)/i;

const FORBIDDEN_PARAM_KEYS = new Set([
  "email",
  "password",
  "token",
  "authorization",
  "phone",
  "name",
  "nickname",
  "user_email",
  "access_token",
  "refresh_token",
]);

const SENSITIVE_QUERY_KEYS = new Set([
  "token",
  "code",
  "email",
  "key",
  "password",
]);

const MAX_PARAM_STRING_LENGTH = 100;

export const isValidGaMeasurementId = (id?: string): id is string => {
  if (!id) {
    return false;
  }
  return GA_MEASUREMENT_ID_PATTERN.test(id.trim());
};

export const getGaMeasurementId = (): string | null => {
  const raw = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return isValidGaMeasurementId(raw) ? raw : null;
};

export const isGaDebugMode = (): boolean =>
  process.env.NEXT_PUBLIC_GA_DEBUG === "true";

export const isGaEnabled = (): boolean =>
  getGaMeasurementId() !== null &&
  (process.env.NODE_ENV === "production" || isGaDebugMode());

export const sanitizeGaParams = (
  params: Record<string, unknown>,
): Record<string, string | number | boolean> => {
  const sanitized: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }

    const normalizedKey = key.trim().toLowerCase();
    if (FORBIDDEN_PARAM_KEYS.has(normalizedKey)) {
      continue;
    }

    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) {
        continue;
      }
      if (EMAIL_PATTERN.test(trimmed) || TOKEN_VALUE_PATTERN.test(trimmed)) {
        continue;
      }
      sanitized[key] = trimmed.slice(0, MAX_PARAM_STRING_LENGTH);
      continue;
    }

    if (typeof value === "number" && Number.isFinite(value)) {
      sanitized[key] = value;
      continue;
    }

    if (typeof value === "boolean") {
      sanitized[key] = value;
    }
  }

  return sanitized;
};

export const sanitizePagePath = (
  pathname: string,
  searchParams?: URLSearchParams | string | null,
): string => {
  const cleanPathname = pathname || "/";
  if (!searchParams) {
    return cleanPathname;
  }

  const rawParams =
    typeof searchParams === "string"
      ? new URLSearchParams(searchParams.startsWith("?") ? searchParams.slice(1) : searchParams)
      : new URLSearchParams(searchParams.toString());

  const safeParams = new URLSearchParams();
  for (const [key, value] of rawParams.entries()) {
    if (SENSITIVE_QUERY_KEYS.has(key.trim().toLowerCase())) {
      continue;
    }
    if (EMAIL_PATTERN.test(value) || TOKEN_VALUE_PATTERN.test(value)) {
      continue;
    }
    safeParams.append(key, value);
  }

  const query = safeParams.toString();
  return query ? `${cleanPathname}?${query}` : cleanPathname;
};

export const trackPageView = (pagePath: string): void => {
  if (typeof window === "undefined" || !isGaEnabled()) {
    return;
  }
  if (typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    ...(isGaDebugMode() ? { debug_mode: true } : {}),
  });
};

export const trackEvent = <K extends GaEventName>(
  eventName: K,
  params: GaEventParamsMap[K],
): void => {
  if (typeof window === "undefined" || !isGaEnabled()) {
    return;
  }
  if (typeof window.gtag !== "function") {
    return;
  }

  const sanitized = sanitizeGaParams(params as Record<string, unknown>);
  window.gtag("event", eventName, {
    ...sanitized,
    ...(isGaDebugMode() ? { debug_mode: true } : {}),
  });
};
