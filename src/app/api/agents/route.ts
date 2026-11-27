import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const agents = await prisma.agent.findMany({
    orderBy: { createdAt: "asc" },
    include: { agentTools: { include: { tool: true } } },
  });

  return NextResponse.json(
    agents.map((a) => ({
      id: a.id,
      name: a.name,
      role: a.role,
      description: a.description,
      model: a.model,
      status: a.status,
      tools: a.agentTools.map((at) => at.tool.name),
    }))
  );
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const body = (await req.json()) as {
    name?: string;
    role?: string;
    description?: string;
    model?: string;
    status?: string;
    toolIds?: string[];
  };

  const name = body.name?.trim();
  const role = body.role?.trim();
  const description = body.description?.trim() ?? "";

  if (!name || !role) {
    return NextResponse.json({ error: "Nama dan peran agen wajib diisi." }, { status: 400 });
  }

  const duplicate = await prisma.agent.findFirst({ where: { name } });
  if (duplicate) {
    return NextResponse.json({ error: "Nama agen sudah dipakai." }, { status: 409 });
  }

  const agent = await prisma.agent.create({
    data: {
      name,
      role,
      description,
      model: body.model?.trim() || "gpt-4o-mini",
      status: body.status === "nonaktif" ? "nonaktif" : "aktif",
      agentTools: {
        create: (body.toolIds ?? []).map((toolId) => ({ toolId })),
      },
    },
  });

  return NextResponse.json({ id: agent.id }, { status: 201 });
}
