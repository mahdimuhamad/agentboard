"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MissionFormModal } from "@/components/MissionFormModal";
import { RunMissionButton } from "@/components/RunMissionButton";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { IconPlus, IconTrash } from "@/components/icons";
import { fmtDate, fmtMs, fmtToken, initials } from "@/lib/utils";
import type { AgentDTO, MissionDTO } from "@/lib/utils";

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "queued", label: "Antre" },
  { key: "running", label: "Berjalan" },
  { key: "completed", label: "Selesai" },
  { key: "failed", label: "Gagal" },
];

export function MissionsClient({ missions, agents }: { missions: MissionDTO[]; agents: AgentDTO[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("semua");
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = filter === "semua" ? missions : missions.filter((m) => m.status === filter);

  const removeMission = async (mission: MissionDTO) => {
    if (!window.confirm(`Hapus misi "${mission.title}"? Riwayat langkahnya juga akan terhapus.`)) return;
    const res = await fetch(`/api/missions/${mission.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else window.alert("Gagal menghapus misi.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Misi</h1>
          <p className="mt-1 text-sm text-stone-500">Delegasikan pekerjaan ke tim agen dan pantau eksekusinya.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-ink px-3.5 py-2 text-sm font-medium text-white hover:bg-ink/90"
        >
          <IconPlus className="h-4 w-4" />
          Misi Baru
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f.key === "semua" ? missions.length : missions.filter((m) => m.status === f.key).length;
          return (
            <button
              type="button"
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                filter === f.key
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
              }`}
            >
              {f.label} <span className="opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-5 py-3 font-medium">Misi</th>
              <th className="px-3 py-3 font-medium">Tim</th>
              <th className="px-3 py-3 font-medium">Prioritas</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Token</th>
              <th className="px-3 py-3 font-medium">Durasi</th>
              <th className="px-5 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-stone-50">
                <td className="px-5 py-3">
                  <Link href={`/missions/${m.id}`} className="font-medium text-stone-800 hover:text-accent">
                    {m.title}
                  </Link>
                  <p className="text-[11px] text-stone-400">
                    {fmtDate(m.createdAt)} • {m.stepCount} langkah
                  </p>
                </td>
                <td className="px-3 py-3">
                  <div className="flex -space-x-1.5">
                    {m.agents.map((a) => (
                      <span
                        key={a.id}
                        title={a.name}
                        className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-stone-200 text-[10px] font-semibold text-stone-600"
                      >
                        {initials(a.name)}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-3"><PriorityBadge priority={m.priority} /></td>
                <td className="px-3 py-3"><StatusBadge status={m.status} /></td>
                <td className="px-3 py-3 text-stone-600">{fmtToken(m.tokenUsage)}</td>
                <td className="px-3 py-3 text-stone-600">{m.durationMs > 0 ? fmtMs(m.durationMs) : "—"}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {(m.status === "queued" || m.status === "failed") && (
                      <RunMissionButton missionId={m.id} status={m.status} />
                    )}
                    <button
                      type="button"
                      title="Hapus"
                      onClick={() => void removeMission(m)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-sm text-stone-400">
                  Tidak ada misi pada filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && <MissionFormModal agents={agents} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
