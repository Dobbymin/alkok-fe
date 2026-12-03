'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { SKILL_QUERY_KEYS } from '@alkok/core';
import { skillApi, type SkillListParams } from '../api/skill.api';

export function useSkillsList(params: Omit<SkillListParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: SKILL_QUERY_KEYS.list({ ...params }),
    queryFn: ({ pageParam }) => skillApi.list({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.meta?.hasNext ? lastPageParam + 1 : undefined,
  });
}

export function useSkillDetail(slug: string) {
  return useQuery({
    queryKey: SKILL_QUERY_KEYS.detail(slug),
    queryFn: () => skillApi.getDetail(slug),
    enabled: Boolean(slug),
  });
}
