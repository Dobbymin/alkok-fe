// @vitest-environment node
import { describe, expect, it } from 'vitest';
import robots from './robots';

describe('robots', () => {
  it('allows AI search/training bots and Yeti while disallowing private routes', () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const agents = rules.map((rule) => rule.userAgent);

    expect(agents).toContain('*');
    expect(agents).toContain('OAI-SearchBot');
    expect(agents).toContain('ChatGPT-User');
    expect(agents).toContain('GPTBot');
    expect(agents).toContain('PerplexityBot');
    expect(agents).toContain('ClaudeBot');
    expect(agents).toContain('Google-Extended');
    expect(agents).toContain('Yeti');

    for (const rule of rules) {
      expect(rule.allow).toEqual(
        expect.arrayContaining([
          '/',
          '/guides',
          '/tools',
          '/skills',
          '/news',
          '/llms.txt',
          '/feed.xml',
        ]),
      );
      expect(rule.disallow).toEqual(expect.arrayContaining(['/vault', '/settings', '/api']));
    }

    expect(result.sitemap).toMatch(/\/sitemap\.xml$/);
  });
});
