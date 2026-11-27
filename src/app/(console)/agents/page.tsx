import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AgentsClient } from "@/components/AgentsClient";
import type { AgentDTO, ToolDTO } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const session = await auth();
  if (!session) return null;

  const [agents, tools, missionAgents, stepAgg] = await Promise.all([
    prisma.agent.findMany({ orderBy: { createdAt: "asc" }, include: { agentTools: { include: { tool: true } } } }),
    prisma.tool.findMany({ orderBy: { name: "asc" }, include: { agentTools: true } }),
    prisma.missionAgent.groupBy({ by: ["agentId"], _count: { _all: true } }),
    prisma.missionStep.groupBy({ by: ["agentName"], _sum: { tokens: true } }),
  ]);

  const missionCount = new Map(missionAgents.map((m) => [m.agentId, m._count._all]));
  const tokenTotal = new Map(stepAgg.map((s) => [s.agentName, s._sum.tokens ?? 0]));

  const agentDTOs: AgentDTO[] = agents.map((a) => ({
    id: a.id,
    name: a.name,
    role: a.role,
    description: a.description,
    model: a.model,
    status: a.status,
    tools: a.agentTools.map((at) => at.tool.name),
    missionCount: missionCount.get(a.id) ?? 0,
    tokenTotal: tokenTotal.get(a.name) ?? 0,
  }));

  const toolDTOs: ToolDTO[] = tools.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    description: t.description,
    agentCount: t.agentTools.length,
  }));

  return <AgentsClient agents={agentDTOs} tools={toolDTOs} />;
}
