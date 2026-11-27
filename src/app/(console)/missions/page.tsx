import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MissionsClient } from "@/components/MissionsClient";
import type { AgentDTO, MissionDTO } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MissionsPage() {
  const session = await auth();
  if (!session) return null;

  const [missions, agents] = await Promise.all([
    prisma.mission.findMany({
      orderBy: { createdAt: "desc" },
      include: { agents: { orderBy: { order: "asc" }, include: { agent: true } }, _count: { select: { steps: true } } },
    }),
    prisma.agent.findMany({
      where: { status: "aktif" },
      orderBy: { createdAt: "asc" },
      include: { agentTools: { include: { tool: true } } },
    }),
  ]);

  const missionDTOs: MissionDTO[] = missions.map((m) => ({
    id: m.id,
    title: m.title,
    objective: m.objective,
    priority: m.priority,
    status: m.status,
    tokenUsage: m.tokenUsage,
    durationMs: m.durationMs,
    createdAt: m.createdAt.toISOString(),
    completedAt: m.completedAt ? m.completedAt.toISOString() : null,
    stepCount: m._count.steps,
    agents: m.agents.map((ma) => ({ id: ma.agent.id, name: ma.agent.name, role: ma.agent.role })),
  }));

  const agentDTOs: AgentDTO[] = agents.map((a) => ({
    id: a.id,
    name: a.name,
    role: a.role,
    description: a.description,
    model: a.model,
    status: a.status,
    tools: a.agentTools.map((at) => at.tool.name),
    missionCount: 0,
    tokenTotal: 0,
  }));

  return <MissionsClient missions={missionDTOs} agents={agentDTOs} />;
}
