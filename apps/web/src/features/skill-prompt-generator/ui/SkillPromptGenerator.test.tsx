import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SkillPromptSpec } from '@/entities/skill-prompt';
import { SkillPromptGenerator } from './SkillPromptGenerator';

const spec: SkillPromptSpec = {
  skillId: 'skill-a',
  version: '1',
  title: '맞춤 프롬프트',
  description: '조건에 맞는 프롬프트를 만들어요.',
  fields: [
    {
      key: 'role',
      label: '지원 직무',
      type: 'select',
      required: true,
      default: '백엔드',
      options: ['백엔드', '프론트엔드'],
    },
    {
      key: 'note',
      label: '추가 조건',
      type: 'text',
      required: false,
      maxLength: 150,
    },
  ],
  presets: [{ label: '프론트 프리셋', inputs: { role: '프론트엔드' } }],
};

const fetchMock = vi.fn();

const sse = (event: string, data: object) =>
  new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

const mockStream = () => {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
  });
  fetchMock.mockResolvedValueOnce(new Response(body));
  return {
    send: async (event: string, data: object) => {
      await act(async () => controller.enqueue(sse(event, data)));
    },
    close: async () => {
      await act(async () => controller.close());
    },
  };
};

const requestAt = (index: number) => fetchMock.mock.calls[index]?.[1] as RequestInit;

const submit = () => fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }));

describe('SkillPromptGenerator', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('generates from a preset, streams a preview, then offers copy', async () => {
    const stream = mockStream();
    render(<SkillPromptGenerator spec={spec} />);
    expect(screen.getByLabelText('추가 조건')).toHaveAttribute('maxlength', '150');

    const preset = screen.getByRole('button', { name: '프론트 프리셋' });
    fireEvent.click(preset);
    fireEvent.click(preset);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestAt(0).body).toBe(JSON.stringify({ inputs: { role: '프론트엔드', note: '' } }));
    expect(screen.getByRole('button', { name: '생성 중...' })).toBeDisabled();

    await stream.send('chunk', { text: '첫 조각' });
    expect(await screen.findByText('첫 조각')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /복사/ })).toBeNull();

    await stream.send('complete', {
      prompt: '완성 프롬프트',
      cached: false,
      model: 'm',
      latencyMs: 1,
    });
    expect(await screen.findByText('완성 프롬프트')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '채팅 AI에 붙여 넣을 프롬프트 복사' }),
    ).toBeInTheDocument();
  });

  it('keeps the invocation result title for specs with an agent field', async () => {
    const stream = mockStream();
    const agentSpec: SkillPromptSpec = {
      ...spec,
      fields: [
        ...spec.fields,
        {
          key: 'agent',
          label: '에이전트',
          type: 'select',
          required: true,
          default: 'Claude Code',
          options: ['Claude Code'],
        },
      ],
    };
    render(<SkillPromptGenerator spec={agentSpec} />);

    submit();
    await stream.send('complete', {
      prompt: '호출 프롬프트',
      cached: false,
      model: 'm',
      latencyMs: 1,
    });

    expect(await screen.findByRole('button', { name: '맞춤 프롬프트 복사' })).toBeInTheDocument();
  });

  it('sends the edited form values', async () => {
    const user = userEvent.setup();
    mockStream();
    render(<SkillPromptGenerator spec={spec} />);

    await user.click(screen.getByLabelText(/지원 직무/));
    await user.click(await screen.findByRole('option', { name: '프론트엔드' }));
    await user.type(screen.getByLabelText('추가 조건'), '이력서 기준');
    submit();

    expect(requestAt(0).body).toBe(
      JSON.stringify({
        inputs: { role: '프론트엔드', note: '이력서 기준' },
      }),
    );
  });

  it('shows the out-of-scope notice on rejected', async () => {
    const stream = mockStream();
    render(<SkillPromptGenerator spec={spec} />);

    submit();
    await stream.send('rejected', {
      code: 'OUT_OF_SCOPE',
      message: '스킬 요청만 입력할 수 있습니다.',
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('스킬 요청만 입력할 수 있습니다.');
  });

  it('offers retry and static examples when the stream is cut off', async () => {
    const first = mockStream();
    render(<SkillPromptGenerator spec={spec} hasStaticExamples />);

    submit();
    await first.send('chunk', { text: '잘린 조각' });
    await first.close();

    expect(await screen.findByRole('link', { name: '준비된 예시 프롬프트 보기' })).toHaveAttribute(
      'href',
      '#examples-static',
    );
    expect(screen.queryByText('잘린 조각')).toBeNull();

    mockStream();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('omits the static examples link when there are no static examples', async () => {
    const stream = mockStream();
    render(<SkillPromptGenerator spec={spec} />);

    submit();
    await stream.close();

    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '준비된 예시 프롬프트 보기' })).toBeNull();

    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 429 }));
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByText('요청이 많아요.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '준비된 예시 프롬프트 보기' })).toBeNull();
  });

  const agentSpec: SkillPromptSpec = {
    ...spec,
    fields: [
      {
        key: 'agent',
        label: '사용 환경',
        type: 'select',
        required: true,
        default: 'Claude Code',
        options: ['Claude Code', 'Codex'],
      },
      ...spec.fields,
    ],
    presets: [
      { label: 'agent 미지정', inputs: { role: '프론트엔드' } },
      { label: 'agent 지정', inputs: { agent: 'Claude Code' } },
    ],
  };

  it('keeps the selected agent unless the preset sets one', async () => {
    const user = userEvent.setup();
    mockStream();
    render(<SkillPromptGenerator spec={agentSpec} />);

    await user.click(screen.getByLabelText(/사용 환경/));
    await user.click(await screen.findByRole('option', { name: 'Codex' }));
    fireEvent.click(screen.getByRole('button', { name: 'agent 미지정' }));

    expect(JSON.parse(String(requestAt(0).body)).inputs.agent).toBe('Codex');

    fireEvent.click(screen.getByRole('button', { name: '생성 취소' }));
    mockStream();
    fireEvent.click(screen.getByRole('button', { name: 'agent 지정' }));

    expect(JSON.parse(String(requestAt(1).body)).inputs.agent).toBe('Claude Code');
  });

  it('renders presets with duplicate labels without a key collision', () => {
    const consoleError = vi.spyOn(console, 'error');
    const preset = { label: '같은 라벨', inputs: {} };
    render(<SkillPromptGenerator spec={{ ...spec, presets: [preset, preset] }} />);

    expect(screen.getAllByRole('button', { name: '같은 라벨' })).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('tells how long to wait on 429', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ retryAfterSec: 42 }), { status: 429 }),
    );
    render(<SkillPromptGenerator spec={spec} />);

    submit();

    expect(await screen.findByText(/약 42초 후/)).toBeInTheDocument();
  });

  it('aborts the request on cancel and on unmount', async () => {
    mockStream();
    const { unmount } = render(<SkillPromptGenerator spec={spec} />);

    submit();
    fireEvent.click(screen.getByRole('button', { name: '생성 취소' }));

    expect(requestAt(0).signal?.aborted).toBe(true);
    expect(screen.queryByRole('alert')).toBeNull();

    mockStream();
    submit();
    unmount();
    expect(requestAt(1).signal?.aborted).toBe(true);
  });

  it('renders placeholder for select fields without a default value', () => {
    const optionalSelectSpec: SkillPromptSpec = {
      ...spec,
      fields: [
        {
          key: 'tone',
          label: '어조',
          type: 'select',
          required: false,
          placeholder: '어조를 선택해 주세요',
          options: ['정중하게', '간결하게'],
        },
      ],
      presets: [],
    };

    render(<SkillPromptGenerator spec={optionalSelectSpec} />);
    expect(screen.getByText('어조를 선택해 주세요')).toBeInTheDocument();
  });

  it('validates required fields, sets aria-invalid, and clears error on input', async () => {
    const user = userEvent.setup();
    const requiredTextSpec: SkillPromptSpec = {
      ...spec,
      fields: [
        {
          key: 'topic',
          label: '주제',
          type: 'text',
          required: true,
        },
      ],
      presets: [],
    };

    render(<SkillPromptGenerator spec={requiredTextSpec} />);
    submit();

    const input = screen.getByLabelText(/주제/);
    expect(screen.getByText('주제 항목을 입력해 주세요.')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(input, '분기 보고서');
    expect(screen.queryByText('주제 항목을 입력해 주세요.')).toBeNull();
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('renders textarea, caution banner, and calls guides endpoint when resource is guides', async () => {
    const user = userEvent.setup();
    const stream = mockStream();
    const guideSpec: SkillPromptSpec = {
      ...spec,
      skillId: 'guide-weekly-report-automation',
      fields: [
        {
          key: 'workMemo',
          label: '이번 주 업무 메모',
          type: 'textarea',
          required: true,
          maxLength: 1500,
        },
      ],
      presets: [],
    };

    render(
      <SkillPromptGenerator
        spec={guideSpec}
        resource="guides"
        cautionText="고객사 실명은 익명화하세요."
      />,
    );

    expect(screen.getByText('고객사 실명은 익명화하세요.')).toBeInTheDocument();
    const textarea = screen.getByLabelText(/이번 주 업무 메모/);
    expect(textarea.tagName).toBe('TEXTAREA');

    await user.type(textarea, '- 화: A사 정산 확인');
    submit();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      '/v1/guides/guide-weekly-report-automation/generate-prompt',
    );
    await stream.send('rejected', {
      code: 'OUT_OF_SCOPE',
      message: '선택한 가이드의 맞춤 프롬프트 생성 요청만 입력할 수 있습니다.',
    });
    expect(await screen.findByText('이 가이드의 범위를 벗어난 요청이에요.')).toBeInTheDocument();
  });
});
