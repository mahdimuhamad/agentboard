const MISSION_STATUS: Record<string, { label: string; cls: string }> = {
  queued: { label: "Antre", cls: "bg-stone-100 text-stone-600" },
  running: { label: "Berjalan", cls: "bg-amber-100 text-amber-700" },
  completed: { label: "Selesai", cls: "bg-emerald-100 text-emerald-700" },
  failed: { label: "Gagal", cls: "bg-red-100 text-red-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const item = MISSION_STATUS[status] ?? MISSION_STATUS.queued;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.cls}`}>
      {item.label}
    </span>
  );
}

const PRIORITY_CLS: Record<string, string> = {
  rendah: "bg-stone-100 text-stone-600",
  sedang: "bg-amber-100 text-amber-700",
  tinggi: "bg-red-100 text-red-700",
};

export function PriorityBadge({ priority }: { priority: string }) {
  const cls = PRIORITY_CLS[priority] ?? PRIORITY_CLS.sedang;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${cls}`}>
      {priority}
    </span>
  );
}

const ACTION_META: Record<string, { label: string; cls: string }> = {
  rencana: { label: "Rencana", cls: "bg-stone-100 text-stone-600" },
  tool: { label: "Tool", cls: "bg-accent-soft text-accent" },
  analisis: { label: "Analisis", cls: "bg-sky-100 text-sky-700" },
  "serah-terima": { label: "Serah Terima", cls: "bg-amber-100 text-amber-700" },
  luaran: { label: "Luaran Akhir", cls: "bg-emerald-100 text-emerald-700" },
};

export function ActionBadge({ action }: { action: string }) {
  const item = ACTION_META[action] ?? { label: action, cls: "bg-stone-100 text-stone-600" };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.cls}`}>
      {item.label}
    </span>
  );
}
