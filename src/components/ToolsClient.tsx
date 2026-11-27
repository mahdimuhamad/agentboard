"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ToolFormModal } from "@/components/ToolFormModal";
import { IconPencil, IconPlus, IconTrash } from "@/components/icons";
import type { ToolDTO } from "@/lib/utils";

export function ToolsClient({ tools }: { tools: ToolDTO[] }) {
  const router = useRouter();
  const [modal, setModal] = useState<{ open: boolean; tool: ToolDTO | null }>({ open: false, tool: null });

  const removeTool = async (tool: ToolDTO) => {
    if (!window.confirm(`Hapus tool "${tool.name}"? Agen yang memakainya akan kehilangan akses tool ini.`)) return;
    const res = await fetch(`/api/tools/${tool.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else {
      const data = (await res.json()) as { error?: string };
      window.alert(data.error ?? "Gagal menghapus tool.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Tools</h1>
          <p className="mt-1 text-sm text-stone-500">Registry kemampuan yang dapat dipakai agen saat eksekusi misi.</p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ open: true, tool: null })}
          className="flex items-center gap-2 rounded-lg bg-ink px-3.5 py-2 text-sm font-medium text-white hover:bg-ink/90"
        >
          <IconPlus className="h-4 w-4" />
          Tambah Tool
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-5 py-3 font-medium">Tool</th>
              <th className="px-3 py-3 font-medium">Kategori</th>
              <th className="px-3 py-3 font-medium">Deskripsi</th>
              <th className="px-3 py-3 font-medium">Dipakai</th>
              <th className="px-5 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {tools.map((t) => (
              <tr key={t.id} className="hover:bg-stone-50">
                <td className="px-5 py-3 font-medium text-stone-800">{t.name}</td>
                <td className="px-3 py-3">
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs capitalize text-stone-600">{t.category}</span>
                </td>
                <td className="max-w-md px-3 py-3 text-stone-500">{t.description}</td>
                <td className="px-3 py-3 text-stone-600">{t.agentCount} agen</td>
                <td className="px-5 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => setModal({ open: true, tool: t })}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:bg-stone-50"
                    >
                      <IconPencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Hapus"
                      onClick={() => void removeTool(t)}
                      className="rounded-lg border border-stone-200 p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tools.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-stone-400">
                  Belum ada tool terdaftar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <ToolFormModal tool={modal.tool} onClose={() => setModal({ open: false, tool: null })} />
      )}
    </div>
  );
}
