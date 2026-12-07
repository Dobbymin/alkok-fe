import { cache } from 'react';
import type { SkillPromptSpec } from '@/entities/skill-prompt';
import { aiServerApiGet } from './ai-api-client.server';

// alkok-ai 장애·미지원(404)이 상세 페이지 SSR을 깨뜨리지 않도록 모든 실패는 null
export const fetchSkillPromptSpec = cache(async (slug: string): Promise<SkillPromptSpec | null> => {
  const spec = (await aiServerApiGet(`/v1/skills/${encodeURIComponent(slug)}/spec`, {
    timeoutMs: 1500,
    revalidate: 60,
  })) as SkillPromptSpec | null;

  return Array.isArray(spec?.fields) && Array.isArray(spec.presets) ? spec : null;
});

export const fetchGuidePromptSpec = cache(async (slug: string): Promise<SkillPromptSpec | null> => {
  const spec = (await aiServerApiGet(`/v1/guides/${encodeURIComponent(slug)}/spec`, {
    timeoutMs: 1500,
    revalidate: 60,
  })) as SkillPromptSpec | null;

  return Array.isArray(spec?.fields) && Array.isArray(spec.presets) ? spec : null;
});
