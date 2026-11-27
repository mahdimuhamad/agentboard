import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LandingView } from "@/components/LandingView";

// Halaman pertama publik: landing page produk (hero ber-background, fitur,
// cara kerja, demo misi) — tombol "Masuk dengan Google" adalah gerbang ke konsol.
// Pengunjung yang sudah punya sesi langsung dialihkan ke dashboard.
export default async function Home() {
  const session = await auth();
  if (session) redirect("/dashboard");
  return <LandingView />;
}
