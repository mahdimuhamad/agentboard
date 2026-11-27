import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LandingView } from "@/components/LandingView";

// Halaman pertama publik: landing page produk (hero ber-background, fitur,
// cara kerja, demo misi) — tombol "Masuk dengan Google" adalah gerbang ke konsol.
// Pengunjung yang sudah punya sesi langsung dialihkan ke dashboard.
//
// Catatan ketahanan: bila NEXTAUTH_SECRET belum diset (mis. .env belum dibuat
// setelah clone), NextAuth melempar MissingSecretError saat runtime. Kesalahan
// itu ditangkap di sini supaya landing page tetap tampil sebagai pengantar
// produk — login akan menampilkan pesan konfigurasinya sendiri, bukan layar
// putih di seluruh aplikasi.
export default async function Home() {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null; // env belum dikonfigurasi — dianggap belum login.
  }
  if (session) redirect("/dashboard");
  return <LandingView />;
}
