import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getGaMeasurementId,
  isGaDebugMode,
  isGaEnabled,
  isValidGaMeasurementId,
  sanitizeGaParams,
  sanitizePagePath,
  trackEvent,
  trackPageView,
} from "./ga4";

describe("ga4 analytics utilities", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
  });

  describe("isValidGaMeasurementId & getGaMeasurementId", () => {
    it("accepts valid G- measurement IDs", () => {
      expect(isValidGaMeasurementId("G-ABC12345")).toBe(true);
      expect(isValidGaMeasurementId("  g-123456  ")).toBe(true);
    });

    it("rejects empty or malformed IDs", () => {
      expect(isValidGaMeasurementId(undefined)).toBe(false);
      expect(isValidGaMeasurementId("")).toBe(false);
      expect(isValidGaMeasurementId("UA-123456-1")).toBe(false);
      expect(isValidGaMeasurementId("G-123")).toBe(false);
    });

    it("reads and trims NEXT_PUBLIC_GA_MEASUREMENT_ID", () => {
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "  G-TEST1234  ");
      expect(getGaMeasurementId()).toBe("G-TEST1234");
    });
  });

  describe("isGaEnabled & isGaDebugMode", () => {
    it("is disabled without a valid measurement ID", () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
      expect(isGaEnabled()).toBe(false);
    });

    it("is enabled in production when measurement ID is valid", () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST1234");
      expect(isGaEnabled()).toBe(true);
    });

    it("is disabled in development unless NEXT_PUBLIC_GA_DEBUG=true", () => {
      vi.stubEnv("NODE_ENV", "development");
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST1234");
      vi.stubEnv("NEXT_PUBLIC_GA_DEBUG", "false");
      expect(isGaEnabled()).toBe(false);

      vi.stubEnv("NEXT_PUBLIC_GA_DEBUG", "true");
      expect(isGaDebugMode()).toBe(true);
      expect(isGaEnabled()).toBe(true);
    });
  });

  describe("sanitizeGaParams & sanitizePagePath", () => {
    it("strips forbidden PII keys and email/JWT values, and trims to 100 chars", () => {
      const longValue = "a".repeat(150);
      const result = sanitizeGaParams({
        email: "user@example.com",
        user_email: "user@example.com",
        token: "secret",
        nickname: "dobby",
        search_term: "user@example.com",
        auth_header: "Bearer abc.def",
        jwt_val: "eyJhbGciOiJIUzI1NiJ9.payload.sig",
        long_text: longValue,
        count: 3,
        valid: true,
      });

      expect(result).toEqual({
        long_text: "a".repeat(100),
        count: 3,
        valid: true,
      });
    });

    it("strips sensitive query parameters from page paths", () => {
      expect(
        sanitizePagePath(
          "/verify-email",
          "token=abc&code=123&email=a@b.com&tab=guides",
        ),
      ).toBe("/verify-email?tab=guides");
      expect(sanitizePagePath("/tools", "")).toBe("/tools");
    });
  });

  describe("trackPageView & trackEvent", () => {
    it("does not call window.gtag when disabled", () => {
      const gtagMock = vi.fn();
      window.gtag = gtagMock;
      vi.stubEnv("NODE_ENV", "development");
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST1234");

      trackPageView("/guides");
      trackEvent("login", { method: "email" });

      expect(gtagMock).not.toHaveBeenCalled();
    });

    it("calls window.gtag with sanitized params and debug_mode when debug is enabled", () => {
      const gtagMock = vi.fn();
      window.gtag = gtagMock;
      vi.stubEnv("NODE_ENV", "development");
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST1234");
      vi.stubEnv("NEXT_PUBLIC_GA_DEBUG", "true");

      trackPageView("/search?q=ai");
      expect(gtagMock).toHaveBeenCalledWith("event", "page_view", {
        page_path: "/search?q=ai",
        page_location: `${window.location.origin}/search?q=ai`,
        debug_mode: true,
      });

      trackEvent("search", {
        search_term: "mcp",
        source: "quick_search",
      });
      expect(gtagMock).toHaveBeenCalledWith("event", "search", {
        search_term: "mcp",
        source: "quick_search",
        debug_mode: true,
      });
    });
  });
});
