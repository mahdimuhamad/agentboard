"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AgentFormModal } from "@/components/AgentFormModal";
import { IconPencil, IconPlus, IconTrash } from "@/components/icons";
import { fmtToken, initials } from "@/lib/utils";
import type { AgentDTO, ToolDTO } from "@/lib/utils";

export function AgentsClient({ agents, tools }: { agents: AgentDTO[]; tools: ToolDTO[] }) {
  const router = useRouter();
  const [modal, setModal] = useState<{ open: boolean; agent: AgentDTO | null }>({ open: false, agent: null });

  const removeAgent = async (agent: AgentDTO) => {
    if (!window.confirm(`Hapus agen "${agent.name}"? Tugas yang pernah dijalankannya tetap tersimpan di riwayat misi.`)) return;
    const res = await fetch(`/api/agents/${agent.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else {
      const data = (await res.json()) as { error?: string };
      window.alert(data.error ?? "Gagal menghapus agen.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Agen</h1>
          <p className="mt-1 text-sm text-stone-500">Kelola tim AI agent beserta peran, model, dan tool-nya.</p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ open: true, agent: null })}
          className="flex items-center gap-2 rounded-lg bg-ink px-3.5 py-2 text-sm font-medium text-white hover:bg-ink/90"
        >
          <IconPlus className="h-4 w-4" />
          Tambah Agen
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {agents.map((a) => (
          <div key={a.id} className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-sm font-bold text-white">
                  {initials(a.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-900">{a.name}</p>
                  <p className="truncate text-xs text-stone-500">{a.role}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  a.status === "aktif" ? "text-emerald-600" : "text-stone-400"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${a.status === "aktif" ? "bg-emerald-500" : "bg-stone-300"}`} />
                {a.status}
              </span>
            </div>

            <p className="mt-3 line-clamp-2 min-h-[32px] text-xs text-stone-500">
              {a.description || "Tanpa deskripsi."}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md border border-stone-200 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                {a.model}
              </span>
              {a.tools.map((t) => (
                <span key={t} className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
              <p className="text-[11px] text-stone-500">
                Misi: <span className="font-medium text-stone-700">{a.missionCount}</span> • Token:{" "}
                <span className="font-medium text-stone-700">{fmtToken(a.tokenTotal)}</span>
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  title="Edit"
                  onClick={() => setModal({ open: true, agent: a })}
                  className="rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:bg-stone-50"
                >
                  <IconPencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Hapus"
                  onClick={() => void removeAgent(a)}
                  className="rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
                >
                  <IconTrash className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {agents.length === 0 && (
          <div className="rounded-lg border border-dashed border-stone-300 bg-white p-10 text-center md:col-span-2 xl:col-span-3">
            <p className="text-sm text-stone-400">Belum ada agen. Klik "Tambah Agen" untuk membangun tim pertamamu.</p>
          </div>
        )}
      </div>

      {modal.open && (
        <AgentFormModal tools={tools} agent={modal.agent} onClose={() => setModal({ open: false, agent: null })} />
      )}
    </div>
  );
}
