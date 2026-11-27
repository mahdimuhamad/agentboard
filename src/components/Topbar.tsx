"use client";

import { signOut } from "next-auth/react";
import { IconLogout } from "@/components/icons";
import { initials } from "@/lib/utils";
import type { SessionUser } from "@/lib/utils";

export function Topbar({ user, live }: { user: SessionUser; live: boolean }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:px-6">
      <p className="hidden text-sm text-stone-500 sm:block">
        Ruang kerja operasional — <span className="font-medium text-ink">tim AI agent</span>
      </p>

      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
            live ? "border-accent/30 bg-accent-soft text-accent-ink" : "border-line bg-stone-100 text-stone-600"
          }`}
          title={live ? "Luaran akhir misi dihasilkan LLM" : "Jejak eksekusi dihasilkan mesin simulasi"}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-accent" : "bg-stone-400"}`} />
          {live ? "Mode Live LLM" : "Mode Simulasi"}
        </span>

        <div className="flex items-center gap-2.5">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-8 w-8 rounded-full border border-line" />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-xs font-semibold text-stone-600">
              {initials(user.name ?? "Pengguna")}
            </span>
          )}
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-medium text-ink">{user.name ?? "Pengguna"}</p>
            <p className="text-[11px] text-stone-500">{user.email ?? ""}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut({ callbackUrl: "/" })}
            className="ml-1 flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-50"
            title="Keluar"
          >
            <IconLogout className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
