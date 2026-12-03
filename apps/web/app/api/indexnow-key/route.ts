export const dynamic = 'force-dynamic';

const KEY_PATTERN = /^[a-zA-Z0-9-]+$/;

export async function GET() {
  const key = process.env.NEXT_PUBLIC_INDEXNOW_KEY?.trim() ?? '';
  if (!key || !KEY_PATTERN.test(key)) {
    return new Response('Not Found', { status: 404 });
  }

  return new Response(key, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
