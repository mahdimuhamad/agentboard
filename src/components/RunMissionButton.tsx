"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RunMissionButton({
  missionId,
  status,
  size = "sm",
  label = "Jalankan",
}: {
  missionId: string;
  status: string;
  size?: "sm" | "lg";
  label?: string;
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch(`/api/missions/${missionId}/run`, { method: "POST" });
      const data = (await res.json()) as { error?: string; status?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menjalankan misi.");
        setRunning(false);
        return;
      }
      router.refresh();
      setRunning(false);
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setRunning(false);
    }
  };

  const base =
    size === "lg"
      ? "flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white hover:bg-ink/90 disabled:opacity-60"
      : "flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-60";

  return (
    <div className="flex flex-col items-end gap-1">
      <button type="button" disabled={running || status === "running"} onClick={() => void run()} className={base}>
        {running ? "Menjalankan..." : label}
      </button>
      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
