import { describe, expect, it } from 'vitest';
import {
  USER_ROLES,
  findMatchingComparePreset,
  normalizeCompareSlugs,
  POPULAR_COMPARE_PRESETS,
} from './taxonomy.constants';

const KNOWN_SEEDED_TOOL_SLUGS = new Set([
  'chatgpt',
  'claude',
  'gemini',
  'perplexity',
  'microsoft-copilot',
  'notion-ai',
  'notebooklm',
  'clova-note',
  'deepl',
  'gamma',
  'canva-magic-studio',
  'zapier',
  'make',
  'n8n',
  'cursor',
  'wrtn',
  'adobe-firefly',
  'runway',
  'elevenlabs',
  'figma-ai',
  'pickle',
  'muse',
  'grok-bot',
]);

describe('taxonomy compare presets', () => {
  it('defines at least 6 business-purpose presets with valid seeded slugs', () => {
    expect(POPULAR_COMPARE_PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of POPULAR_COMPARE_PRESETS) {
      expect(preset.slugs.length).toBeGreaterThanOrEqual(2);
      expect(preset.slugs.length).toBeLessThanOrEqual(4);
      for (const slug of preset.slugs) {
        expect(KNOWN_SEEDED_TOOL_SLUGS.has(slug)).toBe(true);
      }
    }
  });

  it('normalizes, deduplicates, and caps compare slugs at 4', () => {
    expect(normalizeCompareSlugs('ChatGPT, claude, chatgpt, gemini, perplexity, wrtn')).toEqual([
      'chatgpt',
      'claude',
      'gemini',
      'perplexity',
    ]);
  });

  it('matches presets regardless of slug order', () => {
    const matched = findMatchingComparePreset(['gemini', 'chatgpt', 'claude']);
    expect(matched?.id).toBe('free-chatbots');
  });

  it('defines 7 unique user roles with non-empty labels and descriptions', () => {
    expect(USER_ROLES).toHaveLength(7);
    const slugs = new Set(USER_ROLES.map((r) => r.slug));
    expect(slugs.size).toBe(7);
    for (const role of USER_ROLES) {
      expect(role.name.trim().length).toBeGreaterThan(0);
      expect(role.description.trim().length).toBeGreaterThan(0);
    }
  });
});
