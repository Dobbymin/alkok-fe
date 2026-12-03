"use client";

import { useId, type FormEvent } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CopyableCodeBlock,
  ErrorState,
  FieldGroup,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@alkok/ui";
import { isChatPromptSpec, type SkillPromptSpec } from "@/entities/skill-prompt";
import { useSkillPromptGenerator } from "../model/useSkillPromptGenerator";

const STATIC_EXAMPLES_LINK = (
  <Button asChild variant="link" size="sm" className="h-11 sm:h-8">
    <a href="#examples-static">준비된 예시 프롬프트 보기</a>
  </Button>
);

export const SkillPromptGenerator = ({
  spec,
  hasStaticExamples = false,
}: {
  spec: SkillPromptSpec;
  hasStaticExamples?: boolean;
}) => {
  const idPrefix = useId();
  const {
    values,
    fieldErrors,
    state,
    setValue,
    generate,
    applyPreset,
    cancel,
  } = useSkillPromptGenerator(spec);
  const isStreaming = state.status === "streaming";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void generate();
  };

  return (
    <Card variant="outline" className="min-w-0">
      <CardHeader>
        <CardTitle>{spec.title}</CardTitle>
        <CardDescription>{spec.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {spec.presets.length > 0 ? (
          <div
            role="group"
            aria-label="프리셋으로 바로 생성"
            className="flex flex-wrap gap-2"
          >
            {spec.presets.map((preset, index) => (
              <Button
                key={`${preset.label}-${index}`}
                variant="outline"
                size="sm"
                className="h-auto min-h-11 whitespace-normal break-keep py-1 text-left sm:min-h-8"
                disabled={isStreaming}
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        ) : null}

        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {spec.fields.map((field) => {
              const id = `${idPrefix}-${field.key}`;
              const error = fieldErrors[field.key] || undefined;
              const errorId = `${id}-error`;
              const a11yProps = {
                id,
                "aria-required": field.required,
                "aria-invalid": Boolean(error),
                "aria-describedby": error ? errorId : undefined,
              };
              return (
                <FieldGroup
                  key={field.key}
                  htmlFor={id}
                  label={field.label}
                  required={field.required}
                  error={error}
                  errorId={errorId}
                  className={field.type === "text" ? "sm:col-span-2" : "min-w-0"}
                >
                  {field.type === "select" ? (
                    <Select
                      value={values[field.key]}
                      onValueChange={(value) => setValue(field.key, value)}
                      disabled={isStreaming}
                    >
                      <SelectTrigger {...a11yProps} aria-labelledby={`${id}-label`} className="h-11 sm:h-10">
                        <SelectValue placeholder={field.placeholder ?? "선택해 주세요"}>
                          {values[field.key] || undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      {...a11yProps}
                      className="h-11 sm:h-10"
                      value={values[field.key]}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      disabled={isStreaming}
                      onChange={(e) => setValue(field.key, e.target.value)}
                    />
                  )}
                </FieldGroup>
              );
            })}
          </div>
          <div className="flex gap-2">
            <Button
              type="submit"
              className="h-11 flex-1 sm:h-10 sm:flex-none"
              disabled={isStreaming}
            >
              {isStreaming ? "생성 중..." : "프롬프트 생성"}
            </Button>
            {isStreaming ? (
              <Button
                variant="outline"
                className="h-11 sm:h-10"
                onClick={cancel}
              >
                생성 취소
              </Button>
            ) : null}
          </div>
        </form>

        <p className="sr-only" role="status">
          {isStreaming ? "프롬프트를 생성하고 있어요." : ""}
          {state.status === "success" ? "프롬프트 생성이 끝났어요." : ""}
        </p>

        {state.status === "streaming" && state.text ? (
          <pre className="whitespace-pre-wrap break-words rounded-xl border border-prompt-border bg-prompt-surface p-4 font-mono text-[13px] leading-relaxed text-foreground">
            <code>{state.text}</code>
          </pre>
        ) : null}

        {state.status === "success" ? (
          <CopyableCodeBlock
            title={isChatPromptSpec(spec) ? "채팅 AI에 붙여 넣을 프롬프트" : "맞춤 프롬프트"}
            code={state.prompt}
          />
        ) : null}

        {state.status === "rejected" ? (
          <div
            role="alert"
            className="rounded-xl border border-status-review-border bg-status-review-bg px-4 py-3 text-sm text-status-review-fg"
          >
            <p className="font-semibold">이 스킬의 범위를 벗어난 요청이에요.</p>
            <p className="mt-1">{state.message}</p>
          </div>
        ) : null}

        {state.status === "error" ? (
          <ErrorState
            title="프롬프트를 생성하지 못했어요."
            description={state.message}
            onRetry={() => void generate()}
            action={hasStaticExamples ? STATIC_EXAMPLES_LINK : undefined}
          />
        ) : null}

        {state.status === "rate-limited" ? (
          <ErrorState
            title="요청이 많아요."
            description={
              state.retryAfterSec
                ? `약 ${state.retryAfterSec}초 후에 다시 시도해 주세요.`
                : "잠시 후 다시 시도해 주세요."
            }
            onRetry={() => void generate()}
            action={hasStaticExamples ? STATIC_EXAMPLES_LINK : undefined}
          />
        ) : null}
      </CardContent>
    </Card>
  );
};
