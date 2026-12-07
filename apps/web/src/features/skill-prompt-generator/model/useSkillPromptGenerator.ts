'use client';

import { useEffect, useRef, useState } from 'react';
import type { SkillPromptPreset, SkillPromptSpec } from '@/entities/skill-prompt';
import { trackEvent } from '@/shared/lib/analytics';
import {
  createPromptStream,
  GeneratePromptError,
  type PromptResourceType,
} from '../api/generate-prompt.api';

export type SkillPromptGeneratorState =
  | { status: 'idle' }
  | { status: 'streaming'; text: string }
  | { status: 'success'; prompt: string }
  | { status: 'rejected'; message: string }
  | { status: 'error'; message: string }
  | { status: 'rate-limited'; retryAfterSec?: number };

const UNAVAILABLE_MESSAGE =
  '생성 서버에 연결하지 못했어요. 다시 시도하거나 준비된 예시 프롬프트를 사용해 주세요.';

const getDefaultValues = (spec: SkillPromptSpec): Record<string, string> =>
  Object.fromEntries(spec.fields.map((field) => [field.key, field.default ?? '']));

export const useSkillPromptGenerator = (
  spec: SkillPromptSpec,
  resource: PromptResourceType = 'skills',
) => {
  const [values, setValues] = useState(() => getDefaultValues(spec));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<SkillPromptGeneratorState>({
    status: 'idle',
  });
  // 진행 중인 요청. state보다 먼저 갱신돼 연속 클릭도 막는다.
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const setValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const generate = async (inputs: Record<string, string> = values) => {
    if (controllerRef.current) return;

    const missing = Object.fromEntries(
      spec.fields
        .filter((field) => field.required && !inputs[field.key]?.trim())
        .map((field) => [field.key, `${field.label} 항목을 입력해 주세요.`]),
    );
    setFieldErrors(missing);
    if (Object.keys(missing).length > 0) return;

    const controller = new AbortController();
    controllerRef.current = controller;
    let text = '';
    setState({ status: 'streaming', text });

    try {
      for await (const message of createPromptStream(
        spec.skillId,
        inputs,
        controller.signal,
        resource,
      )) {
        if (controller.signal.aborted) return;
        if (message.event === 'chunk') {
          text += message.data.text;
          setState({ status: 'streaming', text });
          continue;
        }
        if (message.event === 'complete') {
          setState({ status: 'success', prompt: message.data.prompt });
          trackEvent('prompt_generate', { skill_slug: spec.skillId });
        } else if (message.event === 'rejected') {
          setState({ status: 'rejected', message: message.data.message });
        } else {
          setState({ status: 'error', message: message.data.message });
        }
        return;
      }
      // 종료 이벤트 없이 스트림이 끊긴 경우
      if (!controller.signal.aborted) {
        setState({ status: 'error', message: UNAVAILABLE_MESSAGE });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof GeneratePromptError && error.status === 429) {
        setState({
          status: 'rate-limited',
          retryAfterSec: error.retryAfterSec,
        });
        return;
      }
      setState({
        status: 'error',
        message:
          error instanceof GeneratePromptError && error.status < 500
            ? error.message
            : UNAVAILABLE_MESSAGE,
      });
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  };

  const applyPreset = (preset: SkillPromptPreset) => {
    if (controllerRef.current) return;
    const next = {
      ...getDefaultValues(spec),
      // 사용 환경은 사용자의 선택을 유지하고, 프리셋이 지정할 때만 바꾼다.
      ...('agent' in values && { agent: values.agent }),
      ...preset.inputs,
    };
    setValues(next);
    void generate(next);
  };

  const cancel = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setState({ status: 'idle' });
  };

  return {
    values,
    fieldErrors,
    state,
    setValue,
    generate,
    applyPreset,
    cancel,
  };
};
