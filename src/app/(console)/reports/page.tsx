import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MissionTrendChart } from "@/components/MissionTrendChart";
import { PrintButton } from "@/components/PrintButton";
import { StatCard } from "@/components/StatCard";
import { IconClock, IconFlag, IconUsers, IconZap } from "@/components/icons";
import { fmtDate, fmtDateShort, fmtInt, fmtMs, fmtToken } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const session = await auth();
  if (!session) return null;

  const [missions, steps, agents] = await Promise.all([
    prisma.mission.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.missionStep.findMany({ include: { mission: true } }),
    prisma.agent.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  const completed = missions.filter((m) => m.status === "completed");
  const failed = missions.filter((m) => m.status === "failed");
  const finished = completed.length + failed.length;
  const successRate = finished > 0 ? Math.round((completed.length / finished) * 100) : 0;
  const totalToken = missions.reduce((acc, m) => acc + m.tokenUsage, 0);
  const avgDuration =
    missions.length > 0 ? missions.reduce((acc, m) => acc + m.durationMs, 0) / missions.filter((m) => m.durationMs > 0).length || 0 : 0;

  // Kinerja per agen
  const agentRows = agents.map((a) => {
    const agentSteps = steps.filter((s) => s.agentName === a.name);
    const token = agentSteps.reduce((acc, s) => acc + s.tokens, 0);
    const missionIds = new Set(agentSteps.map((s) => s.missionId));
    const failedSteps = agentSteps.filter((s) => s.status === "gagal").length;
    const avgStepMs =
      agentSteps.length > 0 ? agentSteps.reduce((acc, s) => acc + s.durationMs, 0) / agentSteps.length : 0;
    return { name: a.name, role: a.role, missions: missionIds.size, token, steps: agentSteps.length, failedSteps, avgStepMs };
  });

  const maxToken = Math.max(1, ...agentRows.map((r) => r.token));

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

  // Narasi evaluasi otomatis
  const best = [...agentRows].sort((a, b) => b.missions - a.missions)[0];
  const mostToken = [...agentRows].sort((a, b) => b.token - a.token)[0];
  const insights: string[] = [];
  if (best && best.missions > 0) {
    insights.push(`${best.name} menjadi agen paling sibuk dengan ${best.missions} misi dan ${fmtToken(best.token)} token terpakai.`);
  }
  if (mostToken) {
    insights.push(
      `Beban token terbesar ada pada ${mostToken.name} (${fmtToken(mostToken.token)} token, ${Math.round((mostToken.token / totalToken) * 100) || 0}% dari total).`
    );
  }
  insights.push(
    `Tingkat keberhasilan misi saat ini ${successRate}% (${completed.length} berhasil, ${failed.length} gagal). ${
      failed.length > 0 ? "Misi gagal dapat dijalankan ulang langsung dari halaman detail misi." : "Tidak ada misi gagal pada periode ini."
    }`
  );
  if (agentRows.length > 0) {
    const lightest = [...agentRows].sort((a, b) => a.token - b.token)[0];
    if (lightest && lightest.token < maxToken * 0.4) {
      insights.push(
        `Utilisasi ${lightest.name} relatif rendah (${fmtToken(lightest.token)} token) — pertimbangkan mendelegasikan sebagian misi ke agen ini untuk menyeimbangkan beban tim.`
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Laporan Evaluasi</h1>
          <p className="mt-1 text-sm text-stone-500">
            Ringkasan kinerja tim agen sejak {fmtDate(missions[0]?.createdAt ?? new Date())}.
          </p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Misi Selesai" value={fmtInt(completed.length)} sub={`${failed.length} gagal • ${successRate}% keberhasilan`} icon={<IconFlag className="h-5 w-5" />} />
        <StatCard label="Total Token" value={fmtToken(totalToken)} sub="Seluruh eksekusi" icon={<IconZap className="h-5 w-5" />} />
        <StatCard label="Rata-rata Durasi Misi" value={fmtMs(Math.round(avgDuration))} sub="Misi yang sudah dieksekusi" icon={<IconClock className="h-5 w-5" />} />
        <StatCard label="Ukuran Tim" value={fmtInt(agents.length)} sub="Agen terdaftar" icon={<IconUsers className="h-5 w-5" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-stone-900">Kinerja per Agen</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-5 py-2.5 font-medium">Agen</th>
                <th className="px-3 py-2.5 font-medium">Misi</th>
                <th className="px-3 py-2.5 font-medium">Langkah</th>
                <th className="px-3 py-2.5 font-medium">Token</th>
                <th className="px-5 py-2.5 font-medium">Rata2/langkah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {agentRows.map((r) => (
                <tr key={r.name} className="hover:bg-stone-50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-stone-800">{r.name}</p>
                    <p className="text-[11px] text-stone-400">{r.role}</p>
                  </td>
                  <td className="px-3 py-3 text-stone-600">{fmtInt(r.missions)}</td>
                  <td className="px-3 py-3 text-stone-600">{fmtInt(r.steps)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-stone-100">
                        <div className="h-full rounded-full bg-ink" style={{ width: `${Math.round((r.token / maxToken) * 100)}%` }} />
                      </div>
                      <span className="text-xs text-stone-600">{fmtToken(r.token)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-stone-600">{fmtMs(Math.round(r.avgStepMs))}</td>
                </tr>
              ))}
              {agentRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-stone-400">Belum ada data.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Tren 14 Hari Terakhir</h2>
          <p className="mb-3 text-xs text-stone-500">Volume token dan jumlah misi per hari.</p>
          <MissionTrendChart data={days} />
        </div>
      </div>

      <div className="print-plain rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-stone-900">Ringkasan Evaluasi — Otomatis</h2>
        <p className="text-xs text-stone-500">Dihasilkan dari data eksekusi pada periode pelaporan.</p>
        <ul className="mt-4 space-y-2">
          {insights.map((text, i) => (
            <li key={i} className="flex gap-2 text-sm text-stone-600">
              <span className="mt-0.5 text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
