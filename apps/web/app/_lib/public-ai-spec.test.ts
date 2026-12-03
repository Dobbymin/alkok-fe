import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchSkillPromptSpec } from './public-ai-spec';

const SPEC = {
  skillId: 'skill-a',
  version: '1',
  title: 't',
  description: 'd',
  fields: [],
  presets: [],
};

describe('fetchSkillPromptSpec', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('requests the internal alkok-ai spec endpoint with a timeout signal', async () => {
    vi.stubEnv('INTERNAL_AI_API_BASE_URL', 'http://alkok-ai:8000/');
    const fetchMock = vi.fn().mockResolvedValue(Response.json(SPEC));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchSkillPromptSpec('skill-a')).resolves.toEqual(SPEC);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://alkok-ai:8000/v1/skills/skill-a/spec',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
        next: { revalidate: 60 },
      }),
    );
  });

  it.each([
    ['404', () => Promise.resolve(new Response(null, { status: 404 }))],
    ['network error', () => Promise.reject(new TypeError('fetch failed'))],
    ['timeout', () => Promise.reject(new DOMException('timeout', 'TimeoutError'))],
    ['non-JSON body', () => Promise.resolve(new Response('<html>'))],
    ['malformed spec', () => Promise.resolve(Response.json({ detail: 'x' }))],
    ['null body', () => Promise.resolve(Response.json(null))],
  ])('returns null on %s', async (_name, respond) => {
    vi.stubGlobal('fetch', vi.fn(respond));

    await expect(fetchSkillPromptSpec('skill-a')).resolves.toBeNull();
  });
});
