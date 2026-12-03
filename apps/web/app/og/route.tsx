/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { getSiteUrl } from "@alkok/core";
import { loadKoreanOgFonts } from "./compare/og-font.server";
import { loadAlkokLogoDataUri } from "./og-logo";

export const runtime = "nodejs";

const DEFAULT_TITLE = "알콕(Alkok) · AI 정보, 알맹이만 콕.";
const DEFAULT_DESCRIPTION =
  "실무 직장인을 위한 AI 업무 활용 가이드, AI 도구·모델 비교, AI 플러그인·스킬과 최신 AI 소식.";

function trimText(value: string | null, maxLength: number): string {
  if (!value) return "";
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function getHostLabel(): string {
  try {
    return new URL(getSiteUrl()).host;
  } catch {
    return "alkok.dobbymin.cloud";
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const title = trimText(searchParams.get("title"), 90) || DEFAULT_TITLE;
  const description =
    trimText(searchParams.get("description"), 140) || DEFAULT_DESCRIPTION;
  const category = trimText(searchParams.get("category"), 30);
  const hostLabel = getHostLabel();

  const glyphSource = [
    "알콕 Alkok AI 정보, 알맹이만 콕. 공식 출처 · 최신성 검증 실무 AI 카탈로그",
    hostLabel,
    category,
    title,
    description,
  ].join(" ");

  const [fonts, logoDataUri] = await Promise.all([
    loadKoreanOgFonts(glyphSource),
    loadAlkokLogoDataUri(),
  ]);

  const response = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          backgroundColor: "#f8fafc",
          color: "#0f172a",
          padding: "52px 60px",
          fontFamily: fonts.length > 0 ? '"Noto Sans KR", sans-serif' : "sans-serif",
        }}
      >
        {/* Top brand bar */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "14px" }}>
            {logoDataUri ? (
              <img
                src={logoDataUri}
                width={44}
                height={44}
                alt="알콕 로고"
                style={{
                  borderRadius: "12px",
                  border: "1px solid #cbd5e1",
                }}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  fontSize: "22px",
                  fontWeight: 700,
                }}
              >
                a
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "row", alignItems: "baseline", gap: "10px" }}>
              <span style={{ fontSize: "26px", fontWeight: 700, color: "#0f172a" }}>
                알콕 Alkok
              </span>
              <span style={{ fontSize: "17px", fontWeight: 500, color: "#64748b" }}>
                AI 정보, 알맹이만 콕.
              </span>
            </div>
          </div>
          <span style={{ fontSize: "17px", fontWeight: 500, color: "#2563eb" }}>
            {hostLabel}
          </span>
        </div>

        {/* Main content row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "44px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              flex: 1,
            }}
          >
            {category ? (
              <div
                style={{
                  display: "flex",
                  alignSelf: "flex-start",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  backgroundColor: "#dbeafe",
                  color: "#1d4ed8",
                  fontSize: "18px",
                  fontWeight: 700,
                }}
              >
                {category}
              </div>
            ) : null}
            <div
              style={{
                fontSize: title.length > 36 ? "38px" : "46px",
                fontWeight: 700,
                color: "#0f172a",
                lineHeight: 1.25,
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontSize: "22px",
                fontWeight: 500,
                color: "#475569",
                lineHeight: 1.45,
              }}
            >
              {description}
            </div>
          </div>

          {logoDataUri ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "168px",
                height: "168px",
                borderRadius: "36px",
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
              }}
            >
              <img
                src={logoDataUri}
                width={136}
                height={136}
                alt="알콕 심볼"
                style={{ borderRadius: "28px" }}
              />
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #e2e8f0",
            paddingTop: "18px",
          }}
        >
          <span style={{ fontSize: "16px", fontWeight: 500, color: "#64748b" }}>
            공식 출처 · 최신성 검증 실무 AI 카탈로그
          </span>
          <span style={{ fontSize: "16px", fontWeight: 700, color: "#2563eb" }}>
            {hostLabel}
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(fonts.length > 0 ? { fonts } : {}),
    },
  );

  response.headers.set(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  );
  return response;
}
