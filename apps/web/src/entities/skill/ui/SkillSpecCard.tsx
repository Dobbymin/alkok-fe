import Link from "next/link";
import type { ReactNode } from "react";
import type { DifficultyLevel, SkillDetailData, SkillKind } from "@alkok/core";
import { Badge, Card, CardContent, CardHeader } from "@alkok/ui";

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
  verificationSlot?: ReactNode;
  bookmarkSlot?: ReactNode;
}

export const SkillSpecCard = ({
  skill,
  verificationSlot,
  bookmarkSlot,
}: SkillSpecCardProps) => {
  const agents = skill.compatibleAgents ?? [];
  const visibleAgents = agents.slice(0, 3);
  const extraCount = Math.max(0, agents.length - visibleAgents.length);

  return (
    <Card
      variant="outline"
      className="group flex h-full flex-col justify-between transition-colors duration-150 ease-out hover:border-primary/40 hover:bg-card"
    >
      <CardHeader className="gap-2 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary">{SKILL_KIND_LABELS[skill.skillKind]}</Badge>
            <Badge variant="outline">{SKILL_DIFFICULTY_LABELS[skill.difficulty]}</Badge>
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

        <p className="break-keep line-clamp-2 text-xs leading-[1.55] text-muted-foreground">
          {skill.summary}
        </p>

        {visibleAgents.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1 pt-1">
            {visibleAgents.map((agent) => (
              <Badge key={agent} variant="outline" className="text-[11px]">
                {agent}
              </Badge>
            ))}
            {extraCount > 0 ? (
              <span className="text-[11px] text-muted-foreground">+{extraCount}</span>
            ) : null}
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="flex items-center justify-between gap-2 border-t border-separator pt-3 text-xs text-muted-foreground">
        <span className="truncate">{skill.authorName}</span>
        {verificationSlot ? <div className="shrink-0">{verificationSlot}</div> : null}
      </CardContent>
    </Card>
  );
};
