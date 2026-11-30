import { env } from "@alkok/core";

// AI BFF 전용 전송 모듈. 공용 apiClient는 응답을 JSON으로 소비하고
// 인증 토큰·쿠키를 붙이므로 별도 출처의 SSE 요청에는 쓰지 않는다.
export const postAiStream = (
  path: string,
  body: unknown,
  signal: AbortSignal,
) =>
  fetch(`${env.aiApiBaseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(body),
    signal,
  });
