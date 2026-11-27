export type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export type AgentDTO = {
  id: string;
  name: string;
  role: string;
  description: string;
  model: string;
  status: string;
  tools: string[];
  missionCount: number;
  tokenTotal: number;
};

export type ToolDTO = {
  id: string;
  name: string;
  category: string;
  description: string;
  agentCount: number;
};

export type MissionAgentDTO = {
  id: string;
  name: string;
  role: string;
};

export type MissionDTO = {
  id: string;
  title: string;
  objective: string;
  priority: string;
  status: string;
  tokenUsage: number;
  durationMs: number;
  createdAt: string;
  completedAt: string | null;
  stepCount: number;
  agents: MissionAgentDTO[];
};

export type StepDTO = {
  id: string;
  stepOrder: number;
  agentId: string | null;
  agentName: string;
  action: string;
  toolName: string | null;
  input: string | null;
  output: string | null;
  tokens: number;
  durationMs: number;
  status: string;
};

export function fmtInt(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function fmtToken(value: number): string {
  if (value >= 1000) {
    const v = value / 1000;
    return `${v.toFixed(1).replace(".", ",")} rb`;
  }
  return String(value);
}

export function fmtMs(value: number): string {
  if (value < 1000) return `${value} ms`;
  const totalSeconds = value / 1000;
  if (totalSeconds < 60) return `${totalSeconds.toFixed(1).replace(".", ",")} dtk`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);
  return `${minutes} mnt ${seconds} dtk`;
}

export function fmtDate(value: Date | string | null): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export function fmtDateShort(value: Date): string {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(value);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
