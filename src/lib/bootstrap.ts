// Bootstrap basis data AgentBoard.
//
// Alasan ada file ini: di lingkungan serverless (mis. Vercel) berkas basis data
// SQLite tidak dibawa di dalam repositori, jadi tabel & data demo harus dibuat
// otomatis saat instance dingin pertama kali membuka koneksi:
//   1) buat tabel bila belum ada (DDL di bawah, hasil `prisma migrate diff`),
//   2) isi data demo (5 tools, 3 agen, 4 misi) bila basis data masih kosong.
// Di lokal, `npm run db:setup` memakai jalur yang sama melalui prisma/seed.ts.

import type { PrismaClient } from "@prisma/client";
import { generateSteps } from "./engine";

// DDL skema domain AgentBoard (SQLite) — satu pernyataan per elemen array.
const DDL_STATEMENTS: string[] = [
  'CREATE TABLE "Tool" (\n    "id" TEXT NOT NULL PRIMARY KEY,\n    "name" TEXT NOT NULL,\n    "category" TEXT NOT NULL,\n    "description" TEXT NOT NULL,\n    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
  'CREATE TABLE "Agent" (\n    "id" TEXT NOT NULL PRIMARY KEY,\n    "name" TEXT NOT NULL,\n    "role" TEXT NOT NULL,\n    "description" TEXT NOT NULL,\n    "model" TEXT NOT NULL DEFAULT \'gpt-4o-mini\',\n    "status" TEXT NOT NULL DEFAULT \'aktif\',\n    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n);',
  'CREATE TABLE "AgentTool" (\n    "agentId" TEXT NOT NULL,\n    "toolId" TEXT NOT NULL,\n\n    PRIMARY KEY ("agentId", "toolId"),\n    CONSTRAINT "AgentTool_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,\n    CONSTRAINT "AgentTool_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "Tool" ("id") ON DELETE CASCADE ON UPDATE CASCADE\n);',
  'CREATE TABLE "Mission" (\n    "id" TEXT NOT NULL PRIMARY KEY,\n    "title" TEXT NOT NULL,\n    "objective" TEXT NOT NULL,\n    "priority" TEXT NOT NULL DEFAULT \'sedang\',\n    "status" TEXT NOT NULL DEFAULT \'queued\',\n    "tokenUsage" INTEGER NOT NULL DEFAULT 0,\n    "durationMs" INTEGER NOT NULL DEFAULT 0,\n    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n    "completedAt" DATETIME\n);',
  'CREATE TABLE "MissionAgent" (\n    "missionId" TEXT NOT NULL,\n    "agentId" TEXT NOT NULL,\n    "order" INTEGER NOT NULL,\n\n    PRIMARY KEY ("missionId", "agentId"),\n    CONSTRAINT "MissionAgent_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission" ("id") ON DELETE CASCADE ON UPDATE CASCADE,\n    CONSTRAINT "MissionAgent_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent" ("id") ON DELETE CASCADE ON UPDATE CASCADE\n);',
  'CREATE TABLE "MissionStep" (\n    "id" TEXT NOT NULL PRIMARY KEY,\n    "missionId" TEXT NOT NULL,\n    "stepOrder" INTEGER NOT NULL,\n    "agentId" TEXT,\n    "agentName" TEXT NOT NULL,\n    "action" TEXT NOT NULL,\n    "toolName" TEXT,\n    "input" TEXT,\n    "output" TEXT,\n    "tokens" INTEGER NOT NULL DEFAULT 0,\n    "durationMs" INTEGER NOT NULL DEFAULT 0,\n    "status" TEXT NOT NULL DEFAULT \'selesai\',\n    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n    CONSTRAINT "MissionStep_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission" ("id") ON DELETE CASCADE ON UPDATE CASCADE,\n    CONSTRAINT "MissionStep_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent" ("id") ON DELETE SET NULL ON UPDATE CASCADE\n);',
  'CREATE UNIQUE INDEX "Tool_name_key" ON "Tool"("name");',
];

const HARI = 24 * 60 * 60 * 1000;

/**
 * Pastikan skema & data demo tersedia. Aman dipanggil berulang kali:
 * - tabel sudah ada  -> DDL dilewati,
 * - data sudah ada   -> seed dilewati.
 */
export async function ensureSchema(prisma: PrismaClient): Promise<void> {
  try {
    await prisma.agent.count();
  } catch {
    // Tabel belum ada (basis data baru / instance serverless dingin).
    for (const sql of DDL_STATEMENTS) {
      await prisma.$executeRawUnsafe(sql);
    }
  }

  if ((await prisma.agent.count()) === 0) {
    await seedDemo(prisma);
  }
}

/** Isi data demo: 5 tools, 3 agen, 4 misi (2 selesai, 1 gagal, 1 antre). */
export async function seedDemo(prisma: PrismaClient): Promise<void> {
  // ---------- Tools ----------
  const tools = await Promise.all([
    prisma.tool.create({ data: { name: "Web Search", category: "pencarian", description: "Mencari informasi terbaru dari sumber publik dan mengembalikan ringkasan tautan relevan." } }),
    prisma.tool.create({ data: { name: "File Reader", category: "data", description: "Membaca file data (CSV, JSON, dokumen) dan mengekstrak isinya untuk diproses." } }),
    prisma.tool.create({ data: { name: "Calculator", category: "utilitas", description: "Melakukan perhitungan numerik presisi tinggi untuk kebutuhan analisis." } }),
    prisma.tool.create({ data: { name: "Summarizer", category: "analitik", description: "Meringkas teks panjang menjadi poin-poin kunci tanpa kehilangan konteks." } }),
    prisma.tool.create({ data: { name: "Translator", category: "komunikasi", description: "Menerjemahkan teks antar bahasa untuk laporan multibahasa." } }),
  ]);
  const toolByName = Object.fromEntries(tools.map((t) => [t.name, t.id]));

  // ---------- Tim agen ----------
  const researcher = await prisma.agent.create({
    data: {
      name: "Researcher",
      role: "Mengumpulkan fakta dan bahan",
      description: "Agen riset: menelusuri sumber, memvalidasi fakta, dan menyiapkan bahan mentah untuk dianalisis.",
      model: "gpt-4o-mini",
      status: "aktif",
      agentTools: {
        create: [
          { toolId: toolByName["Web Search"]! },
          { toolId: toolByName["File Reader"]! },
          { toolId: toolByName["Summarizer"]! },
        ],
      },
    },
  });

  const analyst = await prisma.agent.create({
    data: {
      name: "Analyst",
      role: "Mengolah data dan menghitung",
      description: "Agen analisis: mengolah bahan riset, menghitung metrik, dan menguji konsistensi temuan.",
      model: "gpt-4o-mini",
      status: "aktif",
      agentTools: {
        create: [
          { toolId: toolByName["Calculator"]! },
          { toolId: toolByName["File Reader"]! },
          { toolId: toolByName["Summarizer"]! },
        ],
      },
    },
  });

  const writer = await prisma.agent.create({
    data: {
      name: "Writer",
      role: "Menyusun laporan akhir",
      description: "Agen penulisan: menyusun temuan menjadi laporan akhir yang siap dibaca pemangku kepentingan.",
      model: "gpt-4o-mini",
      status: "aktif",
      agentTools: {
        create: [
          { toolId: toolByName["Summarizer"]! },
          { toolId: toolByName["Translator"]! },
        ],
      },
    },
  });

  const tim = [researcher, analyst, writer];

  // ---------- Misi ----------
  const missions: Array<{
    title: string;
    objective: string;
    priority: string;
    daysAgo: number;
    outcome: "completed" | "failed" | "queued";
  }> = [
    {
      title: "Susun ringkasan tren AI di Indonesia 2025",
      objective:
        "Kumpulkan data perkembangan ekosistem AI Indonesia (startup, investasi, adopsi enterprise) sepanjang 2025 dan susun ringkasan eksekutif tiga poin.",
      priority: "tinggi",
      daysAgo: 12,
      outcome: "completed",
    },
    {
      title: "Analisis biaya vs benefit migrasi ke cloud",
      objective:
        "Bandingkan total biaya kepemilikan (TCO) infrastruktur on-premise versus cloud selama tiga tahun dan rekomendasikan opsi terbaik.",
      priority: "sedang",
      daysAgo: 8,
      outcome: "completed",
    },
    {
      title: "Buat laporan risiko proyek dari data simulasi",
      objective:
        "Identifikasi lima risiko teratas dari data simulasi proyek dan susun laporan risiko beserta rencana mitigasinya.",
      priority: "tinggi",
      daysAgo: 3,
      outcome: "failed",
    },
    {
      title: "Evaluasi sentimen pelanggan kuartal Q4",
      objective:
        "Analisis umpan balik pelanggan selama kuartal Q4, ukur sentimen per aspek layanan, dan susun rekomendasi perbaikan.",
      priority: "sedang",
      daysAgo: 0,
      outcome: "queued",
    },
  ];

  for (const m of missions) {
    const createdAt = new Date(Date.now() - m.daysAgo * HARI - 3 * 60 * 60 * 1000);
    const mission = await prisma.mission.create({
      data: {
        title: m.title,
        objective: m.objective,
        priority: m.priority,
        status: "queued",
        createdAt,
        agents: {
          create: tim.map((agent, index) => ({ agentId: agent.id, order: index })),
        },
      },
    });

    if (m.outcome === "queued") continue;

    const simAgents = tim.map((a) => ({
      id: a.id,
      name: a.name,
      role: a.role,
      tools: tools.map((t) => t.name), // penyederhanaan utk seed
    }));

    const result = generateSteps({
      title: m.title,
      objective: m.objective,
      agents: simAgents,
      seed: mission.id,
      forceFail: m.outcome === "failed",
      forcePass: m.outcome === "completed",
    });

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
        createdAt: new Date(createdAt.getTime() + 60 * 1000),
      })),
    });

    await prisma.mission.update({
      where: { id: mission.id },
      data: {
        status: result.status,
        tokenUsage: result.tokens,
        durationMs: result.durationMs,
        completedAt: new Date(createdAt.getTime() + 120 * 1000),
      },
    });
  }
}
