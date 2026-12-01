"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import {
  getGaMeasurementId,
  isGaDebugMode,
  isGaEnabled,
  sanitizePagePath,
  trackPageView,
} from "@/shared/lib/analytics";

const GaPageViewTracker = ({ ready }: { ready: boolean }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";

  useEffect(() => {
    if (!ready) {
      return;
    }
    const pagePath = sanitizePagePath(pathname ?? "/", search);
    trackPageView(pagePath);
  }, [ready, pathname, search]);

  return null;
};

export const GoogleAnalyticsProvider = () => {
  const [scriptReady, setScriptReady] = useState(false);

  if (!isGaEnabled()) {
    return null;
  }

  const measurementId = getGaMeasurementId();
  if (!measurementId) {
    return null;
  }

  const debugMode = isGaDebugMode();
  const configOptions = debugMode
    ? "{ send_page_view: false, debug_mode: true }"
    : "{ send_page_view: false }";

  return (
    <>
      <Script
        id="ga4-gtag-src"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
      />
      <Script
        id="ga4-gtag-init"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      >
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          window.gtag = window.gtag || gtag;
          window.gtag('js', new Date());
          window.gtag('config', '${measurementId}', ${configOptions});
        `}
      </Script>
      <Suspense fallback={null}>
        <GaPageViewTracker ready={scriptReady} />
      </Suspense>
    </>
  );
};
