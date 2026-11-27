import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateSteps, liveFinalOutput } from "@/lib/engine";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const mission = await prisma.mission.findUnique({
    where: { id: params.id },
    include: {
      agents: {
        orderBy: { order: "asc" },
        include: { agent: { include: { agentTools: { include: { tool: true } } } } },
      },
    },
  });

  if (!mission) return NextResponse.json({ error: "Misi tidak ditemukan." }, { status: 404 });
  if (mission.status === "running") {
    return NextResponse.json({ error: "Misi sedang berjalan." }, { status: 409 });
  }
  if (mission.agents.length === 0) {
    return NextResponse.json(
      { error: "Misi belum memiliki agen pelaksana. Tambahkan agen terlebih dahulu." },
      { status: 400 }
    );
  }

  const simAgents = mission.agents.map((ma) => ({
    id: ma.agent.id,
    name: ma.agent.name,
    role: ma.agent.role,
    tools: ma.agent.agentTools.map((at) => at.tool.name),
  }));

  const result = generateSteps({
    title: mission.title,
    objective: mission.objective,
    agents: simAgents,
    seed: `${mission.id}:${Date.now()}`,
  });

  // Mode Live LLM (opsional): luaran akhir misi dihasilkan LLM.
  if (result.status === "completed" && process.env.OPENAI_API_KEY) {
    const finalStep = result.steps.find((s) => s.action === "luaran");
    if (finalStep) {
      const liveText = await liveFinalOutput(mission.title, mission.objective);
      if (liveText) {
        finalStep.output = `${liveText}\n\n— Dihasilkan LLM (mode live).`;
      }
    }
  }

  await prisma.missionStep.deleteMany({ where: { missionId: mission.id } });

  await prisma.missionStep.createMany({
    data: result.steps.map((s) => ({
      missionId: mission.id,
      stepOrder: s.stepOrder,
      agentId: s.agentId,
      agentName: s.agentName,
      action: s.action,
      toolName: s.toolName,
      input: s.input,
      output: s.output,
      tokens: s.tokens,
      durationMs: s.durationMs,
      status: s.status,
    })),
  });

  await prisma.mission.update({
    where: { id: mission.id },
    data: {
      status: result.status,
      tokenUsage: result.tokens,
      durationMs: result.durationMs,
      completedAt: new Date(),
    },
  });

  return NextResponse.json({
    status: result.status,
    tokens: result.tokens,
    durationMs: result.durationMs,
    steps: result.steps.length,
  });
}
