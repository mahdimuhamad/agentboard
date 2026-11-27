import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const mission = await prisma.mission.findUnique({
    where: { id: params.id },
    include: {
      agents: { orderBy: { order: "asc" }, include: { agent: true } },
      steps: { orderBy: { stepOrder: "asc" } },
    },
  });

  if (!mission) return NextResponse.json({ error: "Misi tidak ditemukan." }, { status: 404 });

  return NextResponse.json({
    id: mission.id,
    title: mission.title,
    objective: mission.objective,
    priority: mission.priority,
    status: mission.status,
    tokenUsage: mission.tokenUsage,
    durationMs: mission.durationMs,
    createdAt: mission.createdAt,
    completedAt: mission.completedAt,
    agents: mission.agents.map((ma) => ({ id: ma.agent.id, name: ma.agent.name, role: ma.agent.role })),
    steps: mission.steps,
  });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const existing = await prisma.mission.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Misi tidak ditemukan." }, { status: 404 });

  await prisma.mission.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
