import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { MissionTrendChart } from "@/components/MissionTrendChart";
import { TokenBarChart } from "@/components/TokenBarChart";
import { IconClock, IconFlag, IconUsers, IconZap } from "@/components/icons";
import { fmtDate, fmtDateShort, fmtInt, fmtMs, fmtToken, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) return null;

  const [missions, agents, steps] = await Promise.all([
    prisma.mission.findMany({ orderBy: { createdAt: "desc" }, include: { agents: { orderBy: { order: "asc" }, include: { agent: true } } } }),
    prisma.agent.findMany({ where: { status: "aktif" }, orderBy: { createdAt: "asc" }, include: { agentTools: { include: { tool: true } } } }),
    prisma.missionStep.findMany({ select: { agentName: true, tokens: true, toolName: true } }),
  ]);

  const total = missions.length;
  const completed = missions.filter((m) => m.status === "completed").length;
  const failed = missions.filter((m) => m.status === "failed").length;
  const queued = missions.filter((m) => m.status === "queued").length;
  const finished = completed + failed;
  const successRate = finished > 0 ? Math.round((completed / finished) * 100) : 0;
  const tokenTotal = missions.reduce((acc, m) => acc + m.tokenUsage, 0);

  // Token per agen (dari langkah eksekusi)
  const tokenMap = new Map<string, number>();
  for (const s of steps) tokenMap.set(s.agentName, (tokenMap.get(s.agentName) ?? 0) + s.tokens);
  const tokenPerAgent = [...tokenMap.entries()]
    .map(([name, token]) => ({ name, token }))
    .sort((a, b) => b.token - a.token);

  // Tren 14 hari
  const days: { label: string; misi: number; token: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const next = new Date(day.getTime() + 24 * 60 * 60 * 1000);
    const dayMissions = missions.filter((m) => {
      const t = m.completedAt ?? m.createdAt;
      return t >= day && t < next;
    });
    days.push({
      label: fmtDateShort(day),
      misi: dayMissions.length,
      token: dayMissions.reduce((acc, m) => acc + m.tokenUsage, 0),
    });
  }

  const recent = missions.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Dashboard</h1>
        <p className="mt-1 text-sm text-stone-500">
          Ringkasan operasional tim agen: status misi, pemakaian token, dan aktivitas terbaru.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Misi" value={fmtInt(total)} sub={`${queued} antre • ${failed} gagal`} icon={<IconFlag className="h-5 w-5" />} />
        <StatCard label="Tingkat Keberhasilan" value={`${successRate}%`} sub={`${completed} dari ${finished} misi selesai`} icon={<IconClock className="h-5 w-5" />} />
        <StatCard label="Token Terpakai" value={fmtToken(tokenTotal)} sub="Total seluruh eksekusi" icon={<IconZap className="h-5 w-5" />} />
        <StatCard label="Agen Aktif" value={fmtInt(agents.length)} sub="Siap menerima delegasi" icon={<IconUsers className="h-5 w-5" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Token per Agen</h2>
          <p className="mb-3 text-xs text-stone-500">Akumulasi token dari seluruh langkah eksekusi.</p>
          {tokenPerAgent.length > 0 ? <TokenBarChart data={tokenPerAgent} /> : <p className="py-16 text-center text-sm text-stone-400">Belum ada data eksekusi.</p>}
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Aktivitas Misi — 14 Hari Terakhir</h2>
          <p className="mb-3 text-xs text-stone-500">Jumlah misi dan token per hari.</p>
          <MissionTrendChart data={days} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-stone-900">Misi Terbaru</h2>
            <Link href="/missions" className="text-xs font-medium text-accent hover:underline">
              Lihat semua
            </Link>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-5 py-2.5 font-medium">Misi</th>
                <th className="px-3 py-2.5 font-medium">Tim</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium">Token</th>
                <th className="px-5 py-2.5 font-medium">Dibuat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recent.map((m) => (
                <tr key={m.id} className="hover:bg-stone-50">
                  <td className="px-5 py-3">
                    <Link href={`/missions/${m.id}`} className="font-medium text-stone-800 hover:text-accent">
                      {m.title}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex -space-x-1.5">
                      {m.agents.map((ma) => (
                        <span
                          key={ma.agent.id}
                          title={ma.agent.name}
                          className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-stone-200 text-[10px] font-semibold text-stone-600"
                        >
                          {initials(ma.agent.name)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3"><StatusBadge status={m.status} /></td>
                  <td className="px-3 py-3 text-stone-600">{fmtToken(m.tokenUsage)}</td>
                  <td className="px-5 py-3 text-stone-500">{fmtDate(m.createdAt)}</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-stone-400">
                    Belum ada misi. Buat misi pertama di menu Misi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Tim Agen Aktif</h2>
          <p className="mb-3 text-xs text-stone-500">Kapabilitas tiap agen beserta tool-nya.</p>
          <div className="space-y-3">
            {agents.map((a) => (
              <div key={a.id} className="rounded-lg border border-stone-200 p-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                    {initials(a.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-800">{a.name}</p>
                    <p className="truncate text-[11px] text-stone-500">{a.role}</p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {a.agentTools.map((at) => (
                    <span key={at.tool.id} className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                      {at.tool.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {agents.length === 0 && (
              <p className="py-8 text-center text-sm text-stone-400">Belum ada agen aktif.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
