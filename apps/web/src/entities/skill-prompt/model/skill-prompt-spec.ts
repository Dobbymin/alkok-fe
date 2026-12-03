import type { SkillPromptSpec } from './skill-prompt.types';

// agent 필드가 없는 스펙은 채팅 AI에 붙여 넣는 자립형 프롬프트를 만든다
export const isChatPromptSpec = (spec: SkillPromptSpec) =>
  !spec.fields.some((field) => field.key === 'agent');
