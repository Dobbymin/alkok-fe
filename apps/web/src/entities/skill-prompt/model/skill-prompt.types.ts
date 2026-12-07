// alkok-ai `GET /v1/skills/{slug}/spec` 응답 계약
export interface SkillPromptField {
  key: string;
  label: string;
  type: 'select' | 'text' | 'textarea';
  required: boolean;
  default?: string;
  options?: string[];
  maxLength?: number;
  placeholder?: string;
}

export interface SkillPromptPreset {
  label: string;
  inputs: Record<string, string>;
}

export interface SkillPromptSpec {
  skillId: string;
  version: string;
  title: string;
  description: string;
  fields: SkillPromptField[];
  presets: SkillPromptPreset[];
}
