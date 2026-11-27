import { PrismaClient } from "@prisma/client";
import { ensureSchema } from "./bootstrap";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const base = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = base;

// Bootstrap dijalankan satu kali per proses: membuat tabel bila belum ada,
// lalu mengisi data demo bila basis data masih kosong. Diperlukan agar demo
// tetap hidup di lingkungan serverless (Vercel) tanpa membawa berkas basis
// data di dalam repositori. Gagal? Dihapus agar percobaan berikutnya mengulang.
let readyPromise: Promise<void> | null = null;
export function ready(): Promise<void> {
  if (!readyPromise) {
    readyPromise = ensureSchema(base).catch((error) => {
      readyPromise = null;
      throw error;
    });
  }
  return readyPromise;
}

// Klien siap pakai: setiap operasi model otomatis menunggu bootstrap selesai,
// jadi halaman & API cukup mengimpor `prisma` tanpa `await ready()` manual.
export const prisma = base.$extends({
  query: {
    $allModels: {
      async $allOperations({ args, query }) {
        await ready();
        return query(args);
      },
    },
  },
});
