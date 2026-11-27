import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { RunMissionButton } from "@/components/RunMissionButton";
import { StatCard } from "@/components/StatCard";
import { TraceTimeline } from "@/components/TraceTimeline";
import { IconArrowLeft, IconClock, IconList, IconUsers, IconZap } from "@/components/icons";
import { fmtDate, fmtInt, fmtMs, fmtToken, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MissionDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return null;

  const mission = await prisma.mission.findUnique({
    where: { id: params.id },
    include: {
      agents: { orderBy: { order: "asc" }, include: { agent: true } },
      steps: { orderBy: { stepOrder: "asc" } },
    },
  });

  if (!mission) notFound();

  const steps = mission.steps.map((s) => ({
    id: s.id,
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
  }));

  const uniqueAgentNames = new Set(steps.map((s) => s.agentName));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/missions" className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-accent">
          <IconArrowLeft className="h-3.5 w-3.5" />
          Kembali ke daftar misi
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-stone-900">{mission.title}</h1>
              <StatusBadge status={mission.status} />
              <PriorityBadge priority={mission.priority} />
            </div>
            <p className="mt-1 max-w-2xl text-sm text-stone-500">{mission.objective}</p>
            <p className="mt-1 text-xs text-stone-400">
              Dibuat {fmtDate(mission.createdAt)}
              {mission.completedAt ? ` • selesai ${fmtDate(mission.completedAt)}` : ""}
            </p>
          </div>
          {mission.status !== "running" && (
            <RunMissionButton
n              missionId={mission.id}
              status={mission.status}
              size="lg"
              label={mission.status === "queued" ? "Jalankan Misi" : "Jalankan Ulang"}
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Token Terpakai" value={fmtToken(mission.tokenUsage)} sub={`${fmtInt(mission.tokenUsage)} token`} icon={<IconZap className="h-5 w-5" />} />
        <StatCard label="Total Durasi" value={fmtMs(mission.durationMs)} sub="Akumulasi seluruh langkah" icon={<IconClock className="h-5 w-5" />} />
        <StatCard label="Jumlah Langkah" value={fmtInt(steps.length)} sub="Termasuk hand-off antar agen" icon={<IconList className="h-5 w-5" />} />
        <StatCard label="Agen Terlibat" value={fmtInt(uniqueAgentNames.size)} sub={`${mission.agents.length} agen ditugaskan`} icon={<IconUsers className="h-5 w-5" />} />
      </div>

      <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Tim Pelaksana</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {mission.agents.map((ma, i) => (
            <span key={ma.agent.id} className="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">
                {initials(ma.agent.name)}
              </span>
              <span className="text-xs font-medium text-stone-700">{ma.agent.name}</span>
              <span className="text-[10px] text-stone-400">urutan #{i + 1}</span>
            </span>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-stone-900">Trace Eksekusi</h2>
        <p className="mb-4 mt-1 text-xs text-stone-500">
          Setiap langkah: agen pelaksana, jenis aksi, tool yang dipanggil, input/output, token, dan durasi.
        </p>
        <TraceTimeline steps={steps} />
      </div>
    </div>
  );
}
