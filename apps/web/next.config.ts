import path from 'node:path';
import type { NextConfig } from 'next';

// Next 기본 ISR 헤더의 stale-while-revalidate(약 1년)는 브라우저가 옛 HTML을 보여 주게 한다.
// 동적 페이지의 private, no-store를 덮어쓰지 않도록 ISR 경로만 나열한다.
// shortcut: 수동 목록. 빌드 출력에 Revalidate가 있는 페이지를 추가하면 여기에도 추가한다.
const ISR_PAGES = [
  '/',
  '/guides',
  '/news',
  '/search',
  '/skills',
  '/skills/category/:domain',
  '/tools',
];

// 강제 CSP는 스크립트·연결 출처와 무관한 지시자만 둔다. script-src 등은 GA 인라인 스크립트용 nonce 도입 후 추가한다.
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  },
];

const indexNowKey = process.env.NEXT_PUBLIC_INDEXNOW_KEY?.trim() ?? '';
const isValidIndexNowKey = /^[a-zA-Z0-9-]+$/.test(indexNowKey);

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
  transpilePackages: ['@alkok/ui', '@alkok/core'],
  poweredByHeader: false,
  async rewrites() {
    if (!isValidIndexNowKey) {
      return [];
    }
    return [
      {
        source: `/${indexNowKey}.txt`,
        destination: '/api/indexnow-key',
      },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      ...ISR_PAGES.map((source) => ({
        source,
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=60, must-revalidate',
          },
        ],
      })),
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
