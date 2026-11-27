"use client";

import { useState } from "react";
import { ActionBadge } from "@/components/StatusBadge";
import { IconArrowRight, IconCheck, IconClock, IconZap } from "@/components/icons";
import { fmtInt, fmtMs, initials } from "@/lib/utils";
import type { StepDTO } from "@/lib/utils";

const AGENT_COLORS = ["bg-ink", "bg-sky-700", "bg-amber-600", "bg-stone-700", "bg-emerald-700"];

export function TraceTimeline({ steps }: { steps: StepDTO[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(steps.slice(0, 2).map((s) => s.id))
  );

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (steps.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-stone-300 bg-white p-10 text-center">
        <p className="text-sm text-stone-400">Belum ada jejak eksekusi. Jalankan misi untuk menghasilkan trace.</p>
      </div>
    );
  }

  // Warna konsisten per nama agen
  const colorMap = new Map<string, string>();
  let ci = 0;
  for (const s of steps) {
    if (!colorMap.has(s.agentName)) {
      colorMap.set(s.agentName, AGENT_COLORS[ci % AGENT_COLORS.length] ?? "bg-stone-700");
      ci++;
    }
  }

  return (
    <ol className="relative space-y-4">
      {steps.map((s, idx) => {
        const isLast = idx === steps.length - 1;
        const open = expanded.has(s.id);
        const failed = s.status === "gagal";
        const agentColor = colorMap.get(s.agentName) ?? "bg-stone-700";

        return (
          <li key={s.id} className="relative flex gap-4">
            {/* Kolom kiri: garis + simpul */}
            <div className="flex flex-col items-center">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                  failed ? "bg-red-600" : agentColor
                }`}
              >
                {initials(s.agentName)}
              </span>
              {!isLast && <span className="mt-1 w-px flex-1 bg-stone-200" />}
            </div>

            {/* Kartu langkah */}
            <div
              className={`mb-1 flex-1 rounded-lg border bg-white p-4 shadow-sm transition ${
                failed ? "border-red-200" : "border-stone-200"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-stone-400">#{s.stepOrder}</span>
                <span className="text-sm font-medium text-stone-800">{s.agentName}</span>
                <ActionBadge action={s.action} />
                {s.toolName && (
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                    tool: {s.toolName}
                  </span>
                )}
                {failed && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                    GAGAL
                  </span>
                )}
                <span className="ml-auto flex items-center gap-3 text-[11px] text-stone-500">
                  <span className="flex items-center gap-1">
                    <IconZap className="h-3 w-3" />
                    {fmtInt(s.tokens)} token
                  </span>
                  <span className="flex items-center gap-1">
                    <IconClock className="h-3 w-3" />
                    {fmtMs(s.durationMs)}
                  </span>
                  {s.status === "selesai" && <IconCheck className="h-3 w-3 text-emerald-500" />}
                </span>
              </div>

              {s.action === "serah-terima" && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                  <IconArrowRight className="h-3.5 w-3.5" />
                  Hand-off antar agen
                </p>
              )}

              <button
                type="button"
                onClick={() => toggle(s.id)}
                className="mt-2 text-xs font-medium text-accent hover:underline"
              >
                {open ? "Sembunyikan detail" : "Lihat detail"}
              </button>

              {open && (
                <div className="mt-2 space-y-2 border-t border-stone-100 pt-2">
                  {s.input && (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">Input</p>
                      <p className="mt-0.5 text-xs text-stone-600">{s.input}</p>
                    </div>
                  )}
                  {s.output && (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">Output</p>
                      <p className={`mt-0.5 whitespace-pre-line text-xs ${failed ? "text-red-700" : "text-stone-600"}`}>
                        {s.output}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
