import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const tools = await prisma.tool.findMany({ orderBy: { name: "asc" }, include: { agentTools: true } });
  return NextResponse.json(
    tools.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      agentCount: t.agentTools.length,
    }))
  );
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const body = (await req.json()) as { name?: string; category?: string; description?: string };
  const name = body.name?.trim();
  const category = body.category?.trim();
  const description = body.description?.trim() ?? "";

  if (!name || !category) {
    return NextResponse.json({ error: "Nama dan kategori tool wajib diisi." }, { status: 400 });
  }

  const duplicate = await prisma.tool.findUnique({ where: { name } });
  if (duplicate) {
    return NextResponse.json({ error: "Nama tool sudah dipakai." }, { status: 409 });
  }

  const tool = await prisma.tool.create({ data: { name, category, description } });
  return NextResponse.json({ id: tool.id }, { status: 201 });
}
