import Link from "next/link";
import type { ReactNode } from "react";
import type { DifficultyLevel, SkillDetailData, SkillKind } from "@alkok/core";
import { Card, CardContent, CardHeader } from "@alkok/ui";
import { AgentLogoStack } from "./AgentLogoStack";

export const SKILL_KIND_LABELS: Record<SkillKind, string> = {
  SKILL: "에이전트 스킬",
  PLUGIN: "플러그인",
  MCP: "MCP 서버",
};

const SKILL_DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  BEGINNER: "입문",
  PRACTICAL: "실무",
  ADVANCED: "응용",
};

export const formatSkillCardTitle = (title: string): string => {
  const korean = title.match(/^.+?\s*\(([^()]+)\)\s*$/)?.[1];
  if (korean && /[가-힣]/.test(korean)) {
    return korean.trim();
  }
  return title;
};

export interface SkillSpecCardProps {
  skill: SkillDetailData;
  bookmarkSlot?: ReactNode;
}

export const SkillSpecCard = ({ skill, bookmarkSlot }: SkillSpecCardProps) => {
  const agents = skill.compatibleAgents ?? [];
  const result = skill.expectedOutputs?.[0]?.title;

  return (
    <Card
      variant="outline"
      className="group flex h-full flex-col transition-colors duration-150 ease-out hover:border-primary/40 hover:bg-card"
    >
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1.5">
            {agents.length > 0 ? <AgentLogoStack agents={agents} /> : null}
            {/* 긴 슬러그만 말줄임하고 유형·난이도는 항상 보이게 둔다 */}
            <p className="flex min-w-0 whitespace-pre text-[11px] text-muted-foreground">
              <span className="truncate font-mono">{skill.skillSlug}</span>
              <span className="shrink-0">
                {" · "}
                {SKILL_KIND_LABELS[skill.skillKind]} · {SKILL_DIFFICULTY_LABELS[skill.difficulty]}
              </span>
            </p>
          </div>
          {bookmarkSlot ? (
            <div className="flex shrink-0 items-center">{bookmarkSlot}</div>
          ) : null}
        </div>

        <Link
          href={`/skills/${skill.slug}`}
          className="break-keep line-clamp-2 text-base font-semibold leading-[1.35] text-foreground transition-colors group-hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {formatSkillCardTitle(skill.title)}
        </Link>

        <p className="break-keep line-clamp-6 text-xs leading-[1.55] text-muted-foreground">
          {skill.summary.replaceAll("`", "")}
        </p>
      </CardHeader>

      {result ? (
        <CardContent className="mt-auto border-t border-separator pt-3">
          <p className="text-[11px] text-muted-foreground">얻는 결과</p>
          <p className="break-keep line-clamp-2 text-xs font-medium leading-[1.5] text-foreground">
            {result}
          </p>
        </CardContent>
      ) : null}
    </Card>
  );
};
