import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const body = (await req.json()) as { name?: string; category?: string; description?: string };
  const name = body.name?.trim();
  const category = body.category?.trim();
  const description = body.description?.trim() ?? "";

  if (!name || !category) {
    return NextResponse.json({ error: "Nama dan kategori tool wajib diisi." }, { status: 400 });
  }

  const existing = await prisma.tool.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Tool tidak ditemukan." }, { status: 404 });

  const duplicate = await prisma.tool.findFirst({ where: { name, NOT: { id: params.id } } });
  if (duplicate) {
    return NextResponse.json({ error: "Nama tool sudah dipakai." }, { status: 409 });
  }

  await prisma.tool.update({ where: { id: params.id }, data: { name, category, description } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

  const existing = await prisma.tool.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Tool tidak ditemukan." }, { status: 404 });

  await prisma.tool.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
