'use client';

import type { ReactNode } from 'react';
import { AuthProvider, QueryProvider, ThemeProvider } from '@alkok/core';
import { SonnerToaster, TooltipProvider } from '@alkok/ui';
import { GoogleAnalyticsProvider } from './GoogleAnalyticsProvider';
import { PwaUpdateProvider } from './PwaUpdateProvider';

export const AppProviders = ({ children }: { children: ReactNode }) => {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <TooltipProvider delayDuration={200}>
            {children}
            <GoogleAnalyticsProvider />
            <PwaUpdateProvider />
            <SonnerToaster />
          </TooltipProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
};
