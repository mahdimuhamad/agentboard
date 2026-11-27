"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconX } from "@/components/icons";
import type { AgentDTO } from "@/lib/utils";

export function MissionFormModal({ agents, onClose }: { agents: AgentDTO[]; onClose: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [priority, setPriority] = useState("sedang");
  const [agentIds, setAgentIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleAgent = (id: string) => {
    setAgentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/missions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, objective, priority, agentIds }),
      });
      const data = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal membuat misi.");
        setSaving(false);
        return;
      }
      router.refresh();
      router.push(`/missions/${data.id}`);
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-stone-200 bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-stone-900">Delegasikan Misi Baru</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100">
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-stone-600">Judul misi</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="cth. Susun ringkasan kompetitor kuartal ini"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">Tujuan / objective</label>
            <textarea
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              rows={3}
              placeholder="Jelaskan hasil akhir yang diinginkan dari misi ini"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">Prioritas</label>
            <div className="mt-2 flex gap-2">
              {["rendah", "sedang", "tinggi"].map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                    priority === p
                      ? "border-ink bg-ink text-white"
                      : "border-stone-300 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">Tim pelaksana (urutan eksekusi mengikuti urutan pemilihan)</label>
            <div className="mt-2 space-y-2">
              {agents.map((a) => {
                const index = agentIds.indexOf(a.id);
                return (
                  <button
                    type="button"
                    key={a.id}
                    onClick={() => toggleAgent(a.id)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
                      index >= 0 ? "border-accent bg-accent-soft" : "border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <span className="text-sm font-medium text-stone-700">
                      {a.name} <span className="text-xs font-normal text-stone-500">— {a.role}</span>
                    </span>
                    <span className="text-xs font-semibold text-accent">
                      {index >= 0 ? `#${index + 1}` : ""}
                    </span>
                  </button>
                );
              })}
              {agents.length === 0 && (
                <p className="text-xs text-stone-400">Belum ada agen. Tambahkan agen terlebih dahulu di menu Agen.</p>
              )}
            </div>
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void submit()}
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink/90 disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Buat & Delegasikan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
