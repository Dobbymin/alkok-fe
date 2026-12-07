import { z } from 'zod';
import { postAiStream } from './http-client';

// alkok-ai `POST /v1/skills/{slug}/generate-prompt` SSE 응답 계약
const generatePromptEventSchema = z.discriminatedUnion('event', [
  z.object({
    event: z.literal('chunk'),
    data: z.object({ text: z.string() }),
  }),
  z.object({
    event: z.literal('complete'),
    data: z.object({
      prompt: z.string(),
      cached: z.boolean(),
      model: z.string(),
      latencyMs: z.number(),
    }),
  }),
  z.object({
    event: z.literal('rejected'),
    data: z.object({ code: z.literal('OUT_OF_SCOPE'), message: z.string() }),
  }),
  z.object({
    event: z.literal('error'),
    data: z.object({
      code: z.literal('UPSTREAM_UNAVAILABLE'),
      message: z.string(),
    }),
  }),
]);

export type GeneratePromptEvent = z.infer<typeof generatePromptEventSchema>;

const httpErrorSchema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
  retryAfterSec: z.number().optional(),
});

export class GeneratePromptError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly retryAfterSec?: number;

  constructor(
    status: number,
    body: z.infer<typeof httpErrorSchema>,
    retryAfterHeader: string | null,
  ) {
    super(body.message ?? '프롬프트를 생성하지 못했어요.');
    this.name = 'GeneratePromptError';
    this.status = status;
    this.code = body.code;
    // Retry-After는 CORS에서 노출되지 않을 수 있어 바디 값을 우선한다.
    this.retryAfterSec = body.retryAfterSec ?? (Number(retryAfterHeader) || undefined);
  }
}

const parseSseBlock = (block: string): GeneratePromptEvent | null => {
  let event = '';
  const data: string[] = [];
  for (const line of block.split(/\r?\n/)) {
    if (line.startsWith('event:')) event = line.slice(6).trim();
    else if (line.startsWith('data:')) data.push(line.slice(5).trimStart());
  }
  // keep-alive 주석 등 data 없는 블록은 건너뛴다.
  if (data.length === 0) return null;
  return generatePromptEventSchema.parse({
    event,
    data: JSON.parse(data.join('\n')),
  });
};

export async function* readGeneratePromptEvents(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<GeneratePromptEvent> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let terminal = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      // 인자 없는 decode()는 디코더에 남은 바이트를 내보낸다.
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      // 종료 전 마지막 조각은 아직 끝나지 않은 블록이다.
      if (!done) buffer = blocks.pop() ?? '';
      for (const block of blocks) {
        const parsed = parseSseBlock(block);
        if (!parsed) continue;
        if (parsed.event !== 'chunk') terminal = true;
        yield parsed;
      }
      if (done) return;
    }
  } finally {
    if (terminal) {
      // 종료 이벤트 뒤에는 서버가 닫을 때까지 읽는다. EOF 전에 cancel()하면
      // 정상 완료된 요청도 net::ERR_ABORTED로 남는다.
      try {
        while (!(await reader.read()).done);
      } catch {
        // 언마운트 abort 등으로 읽기가 끊겨도 이미 받은 결과는 유효하다.
      }
    } else {
      reader.cancel().catch(() => {});
    }
  }
}

export type PromptResourceType = 'skills' | 'guides';

export async function* createPromptStream(
  slug: string,
  inputs: Record<string, string>,
  signal: AbortSignal,
  resource: PromptResourceType = 'skills',
): AsyncGenerator<GeneratePromptEvent> {
  const response = await postAiStream(
    `/v1/${resource}/${encodeURIComponent(slug)}/generate-prompt`,
    { inputs },
    signal,
  );

  if (!response.ok || !response.body) {
    const body = httpErrorSchema.safeParse(await response.json().catch(() => null));
    throw new GeneratePromptError(
      response.status,
      body.success ? body.data : {},
      response.headers.get('Retry-After'),
    );
  }

  yield* readGeneratePromptEvents(response.body);
}
