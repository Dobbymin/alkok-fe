'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { SKILL_KIND_LABELS, AgentLogoIcon, SkillSpecCard, useSkillsList } from '@/entities/skill';
import { DIFFICULTY_LABELS, WORK_DOMAINS } from '@/entities/taxonomy';
import { BookmarkAction } from '@/features/vault-save';
import { cn } from '@alkok/core';
import type { DifficultyLevel, SkillDetailData, SkillKind } from '@alkok/core';
import {
  Button,
  Checkbox,
  EmptyState,
  ErrorState,
  FilterBar,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@alkok/ui';

const COMPATIBLE_AGENT_OPTIONS = [
  'Cursor',
  'Codex',
  'Antigravity',
  'Claude.ai',
  'Windsurf',
  'GitHub Copilot',
  'Gemini CLI',
] as const;

const SORT_LABELS = {
  recommended: '추천순',
  latest: '최신순',
  helpful: '도움됨순',
};

export interface SkillsListPageProps {
  initialSkills?: SkillDetailData[];
  workDomain?: string;
}

export default function SkillsListPage({
  initialSkills = [],
  workDomain = '',
}: SkillsListPageProps) {
  const domainName = WORK_DOMAINS.find((d) => d.slug === workDomain)?.name;
  const [skillKind, setSkillKind] = useState<SkillKind | 'ALL'>('ALL');
  const [agent, setAgent] = useState('ALL');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'ALL'>('ALL');
  const [validOnly, setValidOnly] = useState(true);
  const [sort, setSort] = useState<'recommended' | 'latest' | 'helpful'>('recommended');
  const activeChipRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    activeChipRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [workDomain]);

  const isDefaultFilter =
    skillKind === 'ALL' &&
    agent === 'ALL' &&
    difficulty === 'ALL' &&
    validOnly &&
    sort === 'recommended';

  const query = useSkillsList({
    skillKind: skillKind === 'ALL' ? '' : skillKind,
    agent: agent === 'ALL' ? '' : agent,
    difficulty: difficulty === 'ALL' ? '' : difficulty,
    workDomain,
    validOnly,
    sort,
  });

  const skills =
    query.data?.pages.flatMap((page) => page.data) ?? (isDefaultFilter ? initialSkills : []);
  const showSkeleton = query.isLoading && skills.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {domainName ? `${domainName} 스킬` : '플러그인 · 스킬 · MCP 디렉터리'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {domainName
            ? `${domainName} 업무에 바로 쓰는 스킬·플러그인·MCP의 설치 방법과 예시 요청을 확인하세요.`
            : '에이전트에 바로 연결해 쓰는 스킬·플러그인·MCP(AI를 외부 서비스와 잇는 연결 도구)의 설치 방법, 예시 요청, 비개발자 웹 AI 대안을 확인하세요.'}
        </p>
      </div>

      <nav
        aria-label="스킬 업무 분류"
        className="-mt-2 flex gap-2 overflow-x-auto scrollbar-hidden scroll-fade-x pe-8 md:hidden"
      >
        {[{ slug: '', name: '전체' }, ...WORK_DOMAINS].map((d) => {
          const isActive = d.slug === workDomain;
          return (
            <Link
              key={d.slug}
              href={d.slug ? `/skills/category/${d.slug}` : '/skills'}
              aria-current={isActive ? 'page' : undefined}
              // 활성 칩이 가로 스크롤 밖에 있으면 현재 분류가 안 보이므로 마운트·도메인 변경 시에만 보이게 한다.
              ref={isActive ? activeChipRef : undefined}
              className={cn(
                'flex h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors',
                isActive
                  ? 'border-transparent bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              {d.name}
            </Link>
          );
        })}
      </nav>

      <Tabs value={skillKind} onValueChange={(v) => setSkillKind(v as SkillKind | 'ALL')}>
        <TabsList className="h-auto max-w-full justify-start self-start overflow-x-auto scrollbar-hidden">
          <TabsTrigger className="h-11 shrink-0 sm:h-8" aria-controls={undefined} value="ALL">
            전체
          </TabsTrigger>
          <TabsTrigger className="h-11 shrink-0 sm:h-8" aria-controls={undefined} value="SKILL">
            {SKILL_KIND_LABELS.SKILL}
          </TabsTrigger>
          <TabsTrigger className="h-11 shrink-0 sm:h-8" aria-controls={undefined} value="PLUGIN">
            {SKILL_KIND_LABELS.PLUGIN}
          </TabsTrigger>
          <TabsTrigger className="h-11 shrink-0 sm:h-8" aria-controls={undefined} value="MCP">
            {SKILL_KIND_LABELS.MCP}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <FilterBar
        actions={
          <Select
            value={sort}
            onValueChange={(v) => setSort(v as 'recommended' | 'latest' | 'helpful')}
          >
            <SelectTrigger className="h-11 w-full sm:h-9 sm:w-40" aria-label="정렬 기준">
              <SelectValue placeholder="정렬">{SORT_LABELS[sort]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        <Select value={agent} onValueChange={setAgent}>
          <SelectTrigger className="h-11 w-full sm:h-9 sm:w-40" aria-label="호환 에이전트 필터">
            <SelectValue placeholder="호환 에이전트">
              {agent === 'ALL' ? '전체 에이전트' : agent}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 에이전트</SelectItem>
            {COMPATIBLE_AGENT_OPTIONS.map((opt) => (
              <SelectItem key={opt} value={opt}>
                <span className="flex items-center gap-2">
                  <AgentLogoIcon name={opt} />
                  {opt}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={difficulty}
          onValueChange={(v) => setDifficulty(v as DifficultyLevel | 'ALL')}
        >
          <SelectTrigger className="h-11 w-full sm:h-9 sm:w-40" aria-label="도입 난이도 필터">
            <SelectValue placeholder="도입 난이도">
              {difficulty === 'ALL' ? '전체 난이도' : DIFFICULTY_LABELS[difficulty]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">전체 난이도</SelectItem>
            {(Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]).map((lvl) => (
              <SelectItem key={lvl} value={lvl}>
                {DIFFICULTY_LABELS[lvl]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label className="flex min-h-11 cursor-pointer items-center gap-2 font-normal sm:min-h-9">
          <Checkbox
            checked={validOnly}
            onCheckedChange={(checked) => setValidOnly(Boolean(checked))}
          />
          <span>유효만 보기</span>
        </Label>

        {!isDefaultFilter ? (
          <Button
            type="button"
            variant="ghost"
            className="h-11 sm:h-9"
            onClick={() => {
              setSkillKind('ALL');
              setAgent('ALL');
              setDifficulty('ALL');
              setValidOnly(true);
              setSort('recommended');
            }}
          >
            필터 초기화
          </Button>
        ) : null}
      </FilterBar>

      {query.isError && skills.length === 0 ? (
        <ErrorState
          title="플러그인·스킬 목록을 불러오지 못했습니다."
          action={
            <Button size="sm" onClick={() => query.refetch()}>
              다시 시도
            </Button>
          }
        />
      ) : showSkeleton ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          title="조건에 맞는 플러그인·스킬이 없습니다."
          description="호환 에이전트나 난이도 필터를 조정해 보세요."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => (
            <SkillSpecCard
              key={skill.id}
              skill={skill}
              bookmarkSlot={
                <BookmarkAction
                  iconOnly
                  contentId={skill.id}
                  title={skill.title}
                  contentType={skill.type}
                  slug={skill.slug}
                  summary={skill.summary}
                />
              }
            />
          ))}
        </div>
      )}

      {query.hasNextPage ? (
        <div className="flex flex-col items-center gap-2">
          {query.isFetchNextPageError ? (
            <p role="alert" className="text-sm text-destructive">
              다음 목록을 불러오지 못했습니다.
            </p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="h-11 sm:h-9"
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            {query.isFetchingNextPage ? '불러오는 중…' : '더 보기'}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
