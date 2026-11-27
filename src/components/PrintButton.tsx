"use client";

import { IconPrinter } from "@/components/icons";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
    >
      <IconPrinter className="h-4 w-4" />
      Cetak / Simpan PDF
    </button>
  );
}
