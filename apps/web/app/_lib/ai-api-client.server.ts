import { env } from '@alkok/core';

// serverApiGet은 alkok-be 전용이라 alkok-ai 서버 조회 진입점을 분리. 실패는 모두 null
export async function aiServerApiGet(
  path: string,
  { timeoutMs, revalidate }: { timeoutMs: number; revalidate: number },
): Promise<unknown> {
  try {
    const response = await fetch(`${env.internalAiApiBaseUrl}${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate },
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
