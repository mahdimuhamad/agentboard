"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconX } from "@/components/icons";
import type { AgentDTO, ToolDTO } from "@/lib/utils";

type FormData = {
  name: string;
  role: string;
  description: string;
  model: string;
  status: string;
  toolIds: string[];
};

const MODEL_OPTIONS = ["gpt-4o-mini", "gpt-4o", "gemini-1.5-pro", "claude-3.5-sonnet", "llama-3.1-70b"];

const EMPTY: FormData = { name: "", role: "", description: "", model: "gpt-4o-mini", status: "aktif", toolIds: [] };

export function AgentFormModal({
  tools,
  agent,
  onClose,
}: {
  tools: ToolDTO[];
  agent: AgentDTO | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormData>(
    agent
      ? {
          name: agent.name,
          role: agent.role,
          description: agent.description,
          model: agent.model,
          status: agent.status,
          toolIds: [],
        }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (agent) {
      // toolIds dikirim terpisah lewat map nama→id
      const ids = tools.filter((t) => agent.tools.includes(t.name)).map((t) => t.id);
      setForm((f) => ({ ...f, toolIds: ids }));
    }
  }, [agent, tools]);

  const toggleTool = (id: string) => {
    setForm((f) => ({
      ...f,
      toolIds: f.toolIds.includes(id) ? f.toolIds.filter((x) => x !== id) : [...f.toolIds, id],
    }));
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(agent ? `/api/agents/${agent.id}` : "/api/agents", {
        method: agent ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan agen.");
        setSaving(false);
        return;
      }
      router.refresh();
      onClose();
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 px-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-stone-200 bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-stone-900">
            {agent ? "Edit Agen" : "Tambah Agen"}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100">
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-stone-600">Nama agen</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="cth. Researcher"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">Peran</label>
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="cth. Mengumpulkan fakta dan bahan"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              placeholder="Tanggung jawab agen dalam tim"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-stone-600">Model</label>
              <select
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="aktif">aktif</option>
                <option value="nonaktif">nonaktif</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">Tools yang dapat dipakai</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {tools.map((t) => {
                const active = form.toolIds.includes(t.id);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => toggleTool(t.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-stone-300 text-stone-600 hover:border-stone-400"
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
              {tools.length === 0 && (
                <p className="text-xs text-stone-400">Belum ada tool terdaftar — tambahkan di menu Tools.</p>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          )}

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
              {saving ? "Menyimpan..." : "Simpan Agen"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
