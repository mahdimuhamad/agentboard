import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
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

  const existing = await prisma.agent.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Agen tidak ditemukan." }, { status: 404 });

  const name = body.name?.trim();
  const role = body.role?.trim();
  if (!name || !role) {
    return NextResponse.json({ error: "Nama dan peran agen wajib diisi." }, { status: 400 });
  }

  const duplicate = await prisma.agent.findFirst({ where: { name, NOT: { id: params.id } } });
  if (duplicate) {
    return NextResponse.json({ error: "Nama agen sudah dipakai." }, { status: 409 });
  }

  await prisma.$transaction([
    prisma.agentTool.deleteMany({ where: { agentId: params.id } }),
    prisma.agent.update({
      where: { id: params.id },
      data: {
        name,
        role,
        description: body.description?.trim() ?? "",
        model: body.model?.trim() || existing.model,
        status: body.status === "nonaktif" ? "nonaktif" : "aktif",
      },
    }),
    prisma.agentTool.createMany({
      data: (body.toolIds ?? []).map((toolId) => ({ agentId: params.id, toolId })),
    }),
  ]);

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const existing = await prisma.agent.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Agen tidak ditemukan." }, { status: 404 });

  await prisma.agent.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
