import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createPromptStream,
  readGeneratePromptEvents,
} from "./generate-prompt.api";

const streamOf = (chunks: Uint8Array[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(chunk));
      controller.close();
    },
  });

const collect = async <T>(source: AsyncIterable<T>) => {
  const items: T[] = [];
  for await (const item of source) items.push(item);
  return items;
};

describe("generate-prompt api", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(["\n", "\r\n"])(
    "parses events split at every byte boundary (%j line ending)",
    async (eol) => {
      const bytes = new TextEncoder().encode(
        [
          ": keep-alive",
          "",
          "event: chunk",
          'data: {"text":"한글\\n조각"}',
          "",
          "event: complete",
          'data: {"prompt":"한글","cached":false,"model":"m","latencyMs":3}',
          "",
          "",
        ].join(eol),
      );
      const events = await collect(
        readGeneratePromptEvents(
          streamOf(Array.from(bytes, (byte) => Uint8Array.of(byte))),
        ),
      );

      expect(events).toEqual([
        { event: "chunk", data: { text: "한글\n조각" } },
        {
          event: "complete",
          data: { prompt: "한글", cached: false, model: "m", latencyMs: 3 },
        },
      ]);
    },
  );

  it("parses a trailing event that ends without a blank line", async () => {
    const bytes = new TextEncoder().encode(
      'event: chunk\ndata: {"text":"a"}\n\nevent: complete\ndata: {"prompt":"끝","cached":false,"model":"m","latencyMs":3}',
    );

    const events = await collect(
      readGeneratePromptEvents(
        streamOf(Array.from(bytes, (byte) => Uint8Array.of(byte))),
      ),
    );

    expect(events.map((e) => e.event)).toEqual(["chunk", "complete"]);
  });

  it("rejects an event that breaks the contract", async () => {
    const bytes = new TextEncoder().encode('event: chunk\ndata: {"x":1}\n\n');
    await expect(
      collect(readGeneratePromptEvents(streamOf([bytes]))),
    ).rejects.toThrow();
  });

  it("posts inputs and maps HTTP errors, preferring retryAfterSec over the header", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ code: "RATE_LIMITED", retryAfterSec: 30 }), {
        status: 429,
        headers: { "Retry-After": "99" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { signal } = new AbortController();

    await expect(
      collect(createPromptStream("skill-a", { role: "백엔드" }, signal)),
    ).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
      retryAfterSec: 30,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://ai.dobbymin.cloud/v1/skills/skill-a/generate-prompt",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ inputs: { role: "백엔드" } }),
        signal,
      }),
    );
  });
});
