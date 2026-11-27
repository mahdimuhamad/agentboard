import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const missions = await prisma.mission.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      agents: { orderBy: { order: "asc" }, include: { agent: true } } ,
      _count: { select: { steps: true } },
    },
  });

  return NextResponse.json(
    missions.map((m) => ({
      id: m.id,
      title: m.title,
      objective: m.objective,
      priority: m.priority,
      status: m.status,
      tokenUsage: m.tokenUsage,
      durationMs: m.durationMs,
      createdAt: m.createdAt,
      completedAt: m.completedAt,
      stepCount: m._count.steps,
      agents: m.agents.map((ma) => ({ id: ma.agent.id, name: ma.agent.name, role: ma.agent.role })),
    }))
  );
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const body = (await req.json()) as {
    title?: string;
    objective?: string;
    priority?: string;
    agentIds?: string[];
  };

  const title = body.title?.trim();
  const objective = body.objective?.trim();
  const agentIds = Array.isArray(body.agentIds) ? body.agentIds.filter(Boolean) : [];

  if (!title || !objective) {
    return NextResponse.json({ error: "Judul dan tujuan misi wajib diisi." }, { status: 400 });
  }
  if (agentIds.length === 0) {
    return NextResponse.json({ error: "Pilih minimal satu agen pelaksana." }, { status: 400 });
  }

  const validAgents = await prisma.agent.findMany({ where: { id: { in: agentIds } } });
  if (validAgents.length !== agentIds.length) {
    return NextResponse.json({ error: "Terdapat agen yang tidak valid." }, { status: 400 });
  }

  const priority = ["rendah", "sedang", "tinggi"].includes(body.priority ?? "")
    ? (body.priority as string)
    : "sedang";

  const mission = await prisma.mission.create({
    data: {
      title,
      objective,
      priority,
      status: "queued",
      agents: {
        create: agentIds.map((agentId, index) => ({ agentId, order: index })),
      },
    },
  });

  return NextResponse.json({ id: mission.id }, { status: 201 });
}
