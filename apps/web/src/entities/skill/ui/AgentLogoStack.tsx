import { Badge } from "@alkok/ui";

const MAX_LOGOS = 4;

const LOGO_BY_AGENT: Record<string, string> = {
  claudecode: "claude",
  claudeai: "claude",
  claudedesktop: "claude",
  codex: "openai",
  chatgpt: "openai",
  cursor: "cursor",
  antigravity: "antigravity",
  windsurf: "windsurf",
  githubcopilot: "copilot",
  geminicli: "gemini",
  grok: "grok",
};

const getAgentLogo = (name: string): string | undefined =>
  LOGO_BY_AGENT[name.toLowerCase().replace(/[\s.]/g, "")];

// 흰 칩 위에 올려 단색(검정) 로고도 다크 모드에서 보이게 한다.
const LogoChip = ({ logo, label }: { logo: string; label: string }) => (
  <span
    title={label}
    className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-border"
  >
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/agents/${logo}.svg`} alt={label} width={20} height={20} className="size-5" />
  </span>
);

export const AgentLogoIcon = ({ name }: { name: string }) => {
  const logo = getAgentLogo(name);
  return logo ? <LogoChip logo={logo} label={name} /> : null;
};

export const AgentLogoStack = ({ agents }: { agents: string[] }) => {
  const groups = new Map<string, string[]>();
  const unmapped: string[] = [];
  for (const agent of agents) {
    const logo = getAgentLogo(agent);
    if (!logo) {
      unmapped.push(agent);
    } else {
      groups.set(logo, [...(groups.get(logo) ?? []), agent]);
    }
  }
  const entries = [...groups.entries()];
  const extra = entries.length - MAX_LOGOS;

  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-[11px] text-muted-foreground">호환</span>
      {entries.length > 0 ? (
        <div className="flex items-center gap-0.5">
          {entries.slice(0, MAX_LOGOS).map(([logo, names]) => (
            <LogoChip key={logo} logo={logo} label={names.join(", ")} />
          ))}
          {extra > 0 ? (
            <span className="relative z-10 pl-2.5 text-[11px] text-muted-foreground">+{extra}</span>
          ) : null}
        </div>
      ) : null}
      {unmapped.map((agent) => (
        <Badge key={agent} variant="outline" className="text-[11px]">
          {agent}
        </Badge>
      ))}
    </div>
  );
};
