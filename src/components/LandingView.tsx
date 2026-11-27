"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { PROFILE_DUMMY } from "@/lib/auth";
import {
  IconChart,
  IconClock,
  IconList,
  IconPrinter,
  IconWrench,
  IconZap,
} from "@/components/icons";

/* =========================================================
   Elemen visual dasar
   ========================================================= */

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3h3.86c2.26-2.09 3.56-5.17 3.56-8.88z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.16 7.16 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.97 11.97 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

/** Logo AgentBoard: tiga titik (agen) yang saling tersambung. */
export function TriadMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className ?? "h-6 w-6"}
      aria-hidden="true"
    >
      <path
        d="M12 4.8 5 17.2M12 4.8l7 12.4M5 17.2h14"
        stroke="currentColor"
        strokeWidth="1.3"
        opacity="0.45"
      />
      <circle cx="12" cy="4.8" r="2.8" fill="currentColor" />
      <circle cx="5" cy="17.2" r="2.8" fill="currentColor" opacity="0.72" />
      <circle cx="19" cy="17.2" r="2.8" fill="currentColor" opacity="0.72" />
    </svg>
  );
}

/** Latar hero: grid titik + garis kontur topografis + bayangan lembut. */
function HeroBackdrop() {
  return (
    <>
      <div className="dotgrid-night absolute inset-0" aria-hidden="true" />
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1200 640"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#FAF9F6" strokeWidth="1" opacity="0.09">
          <path d="M-60 500 C 160 420 300 570 520 500 S 860 340 1260 420" />
          <path d="M-60 400 C 200 320 360 480 600 410 S 940 250 1260 330" />
          <path d="M-60 300 C 240 230 400 390 640 320 S 980 170 1260 250" />
          <path d="M-60 580 C 180 500 320 650 560 600 S 900 460 1260 540" />
          <path d="M-60 200 C 260 140 420 300 680 240 S 980 80 1260 170" />
        </g>
        <g fill="#FAF9F6" opacity="0.38">
          <circle cx="160" cy="435" r="3" />
          <circle cx="600" cy="410" r="3.5" />
          <circle cx="900" cy="255" r="3" />
          <circle cx="520" cy="500" r="2.5" />
          <circle cx="1040" cy="300" r="2.5" />
        </g>
        <g stroke="#8FBFAD" strokeWidth="1" opacity="0.4">
          <path d="M160 435 600 410" />
          <path d="M600 410 900 255" />
        </g>
      </svg>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(20,17,15,0) 40%, rgba(20,17,15,0.45) 100%)",
        }}
        aria-hidden="true"
      />
    </>
  );
}

/** Replika mini konsol untuk pratinjau produk di hero. */
function ConsolePreview() {
  const rows: { title: string; status: string; tokens: string; dur: string }[] = [
    { title: "Ringkasan tren AI Indonesia 2025", status: "selesai", tokens: "8,4rb", dur: "12,6 dtk" },
    { title: "Analisis biaya-manfaat migrasi cloud", status: "selesai", tokens: "6,9rb", dur: "9,8 dtk" },
    { title: "Laporan risiko proyek (simulasi)", status: "gagal", tokens: "3,1rb", dur: "5,2 dtk" },
    { title: "Evaluasi sentimen pelanggan Q4", status: "antre", tokens: "—", dur: "—" },
  ];

  const statusStyle: Record<string, string> = {
    selesai: "text-emerald-700",
    gagal: "text-red-700",
    antre: "text-stone-500",
  };

  return (
    <div className="overflow-hidden rounded-lg border border-stone-700/60 bg-[#181412] shadow-2xl shadow-black/40">
      <div className="flex items-center gap-2 border-b border-stone-700/60 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-stone-600" />
          <span className="h-2 w-2 rounded-full bg-stone-600" />
          <span className="h-2 w-2 rounded-full bg-stone-600" />
        </div>
        <p className="mx-auto font-mono text-[10px] tracking-wide text-stone-300">
          agentboard / dashboard
        </p>
        <span className="rounded-sm border border-stone-700 px-1.5 py-0.5 font-mono text-[9px] text-stone-400">
          v1.0
        </span>
      </div>

      <div className="bg-paper p-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone-600">
            Misi terbaru
          </p>
          <div className="flex items-center gap-1.5">
            {["R", "A", "W"].map((c, i) => (
              <span
                key={c}
                className={`flex h-5 w-5 items-center justify-center rounded-sm border text-[10px] font-semibold ${
                  i === 0
                    ? "border-[#1F5EDC]/30 bg-[#1F5EDC]/10 text-[#1F5EDC]"
                    : i === 1
                      ? "border-[#B45309]/30 bg-[#B45309]/10 text-[#B45309]"
                      : "border-accent/30 bg-accent/10 text-accent"
                }`}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <table className="w-full text-left">
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.title} className="align-middle">
                <td className="w-1/2 py-2.5 pr-2 text-[11px] font-medium text-ink">
                  <span className="line-clamp-1">{r.title}</span>
                </td>
                <td className={`py-2.5 pr-2 text-[10px] font-medium ${statusStyle[r.status]}`}>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className={`h-1 w-1 rounded-full ${
                        r.status === "selesai"
                          ? "bg-emerald-500"
                          : r.status === "gagal"
                            ? "bg-red-500"
                            : "bg-stone-400"
                      }`}
                    />
                    {r.status}
                  </span>
                </td>
                <td className="py-2.5 pr-2 text-right font-mono text-[10px] text-stone-600">{r.tokens}</td>
                <td className="py-2.5 text-right font-mono text-[10px] text-stone-600">{r.dur}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 flex items-center justify-between rounded-md border border-line bg-white px-3 py-2">
          <p className="font-mono text-[10px] text-stone-600">
            pipeline: <span className="text-ink">researcher → analyst → writer</span>
          </p>
          <p className="font-mono text-[10px] text-accent">laporan siap</p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   Bagian halaman
   ========================================================= */

function Navbar({
  googleEnabled,
  loading,
  onGoogle,
}: {
  googleEnabled: boolean;
  loading: "google" | "demo" | null;
  onGoogle: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 lg:px-8">
        <a href="#" className="flex items-center gap-2.5 text-ink" aria-label="AgentBoard">
          <TriadMark className="h-6 w-6" />
          <span className="text-[15px] font-semibold tracking-tight">AgentBoard</span>
          <span className="hidden rounded-sm border border-line px-1.5 py-0.5 font-mono text-[9px] text-stone-400 sm:inline">
            v1.0
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-sm text-stone-600 md:flex" aria-label="Navigasi landing">
          <a href="#fitur" className="transition hover:text-ink">Fitur</a>
          <a href="#cara-kerja" className="transition hover:text-ink">Cara kerja</a>
          <a href="#demo" className="transition hover:text-ink">Demo</a>
        </nav>

        <button
          type="button"
          onClick={onGoogle}
          disabled={loading !== null || !googleEnabled}
          className="inline-flex items-center gap-2 rounded-md bg-ink px-3.5 py-2 text-[13px] font-medium text-paper transition hover:bg-ink/85 disabled:opacity-50"
        >
          <GoogleMark />
          {loading === "google" ? "Mengalihkan…" : "Masuk"}
        </button>
      </div>
    </header>
  );
}

function Hero({
  googleEnabled,
  loading,
  onGoogle,
  onDemo,
}: {
  googleEnabled: boolean;
  loading: "google" | "demo" | null;
  onGoogle: () => void;
  onDemo: () => void;
}) {
  return (
    <section className="relative overflow-hidden bg-night text-paper">
      <HeroBackdrop />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 md:py-24 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sage">
            Konsol orkestrasi · AI agent
          </p>
          <h1 className="mt-6 font-serif text-[2.6rem] leading-[1.08] tracking-tight text-paper md:text-[3.4rem]">
            Satu konsol untuk orkestrasi tim AI agent.
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-stone-300">
            AgentBoard memecah pekerjaan ke Researcher, Analyst, dan Writer —
            lalu merekam setiap langkahnya: tool yang dipakai, token yang
            terpakai, durasi tiap tahap, sampai laporan akhir.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGoogle}
              disabled={loading !== null || !googleEnabled}
              className="inline-flex items-center gap-2.5 rounded-md bg-paper px-5 py-3 text-sm font-medium text-night transition hover:bg-white disabled:opacity-50"
            >
              <GoogleMark />
              {loading === "google" ? "Mengalihkan ke Google…" : "Masuk dengan Google"}
            </button>
            <a
              href="#cara-kerja"
              className="inline-flex items-center gap-2 rounded-md border border-stone-600 px-5 py-3 text-sm text-stone-200 transition hover:border-stone-300"
            >
              Lihat cara kerja
            </a>
          </div>

          {!googleEnabled && (
            <p className="mt-4 max-w-md text-xs leading-relaxed text-stone-400">
              Login Google aktif otomatis setelah kredensial OAuth diisi di environment
              (petunjuk ada di README). Selama itu, jelajahi lewat akses demo.
            </p>
          )}

          <dl className="mt-11 flex flex-wrap gap-x-7 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-300">
            <div className="flex items-center gap-1.5"><dt className="text-sage">3</dt><dd>agen</dd></div>
            <div className="flex items-center gap-1.5"><dt className="text-sage">5</dt><dd>tools</dd></div>
            <div className="flex items-center gap-1.5"><dt className="text-sage">4</dt><dd>misi demo</dd></div>
            <div className="flex items-center gap-1.5"><dt className="text-sage">100%</dt><dd>trace per langkah</dd></div>
          </dl>
        </div>

        <div className="lg:col-span-6">
          <ConsolePreview />
          <button
            type="button"
            onClick={onDemo}
            disabled={loading !== null}
            className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-stone-300 transition hover:text-paper disabled:opacity-50"
          >
            {loading === "demo" ? "Memuat konsol demo…" : "Masuk mode demo untuk melihat konsolnya →"}
          </button>
        </div>
      </div>
    </section>
  );
}

const FITUR: { icon: React.ReactNode; title: string; desc: string }[] = [
  {
    icon: <IconList className="h-4 w-4" />,
    title: "Delegasi misi terstruktur",
    desc: "Objektif, prioritas, dan tim agen ditetapkan eksplisit — bukan prompt karangan yang hasilnya tak terkontrol.",
  },
  {
    icon: <IconChart className="h-4 w-4" />,
    title: "Trace eksekusi per langkah",
    desc: "Setiap aksi agen terekam lengkap: agen pelaku, tool yang dipakai, input, output, dan statusnya.",
  },
  {
    icon: <IconClock className="h-4 w-4" />,
    title: "Metrik token & durasi",
    desc: "Konsumsi token dan latensi per agen diukur di setiap misi — biaya jadi angka, bukan tebakan.",
  },
  {
    icon: <IconWrench className="h-4 w-4" />,
    title: "Lima tools terukur",
    desc: "Web Search, File Reader, Calculator, Summarizer, Translator — pemakaian masing-masing tercatat.",
  },
  {
    icon: <IconZap className="h-4 w-4" />,
    title: "Mode LLM hybrid",
    desc: "Live via API key, atau simulasi deterministik tanpa biaya — perilaku konsol tetap sama.",
  },
  {
    icon: <IconPrinter className="h-4 w-4" />,
    title: "Laporan evaluasi otomatis",
    desc: "Rekap keberhasilan, token, dan latensi per misi — tersusun rapi dan siap dicetak.",
  },
];

function Features() {
  return (
    <section id="fitur" className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
      <div className="flex items-baseline justify-between border-b border-line pb-5">
        <h2 className="font-serif text-3xl tracking-tight text-ink">Konsol, bukan kotak hitam</h2>
        <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500 sm:block">
          01 — Fitur
        </p>
      </div>

      <div className="grid gap-px bg-line md:grid-cols-3">
        {FITUR.map((f) => (
          <article key={f.title} className="bg-paper p-6 lg:p-7">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink">
              {f.icon}
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-ink">{f.title}</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-stone-600">{f.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const PIPELINE: { step: string; agent: string; role: string; tools: string }[] = [
  {
    step: "01",
    agent: "Researcher",
    role: "Mengumpulkan bahan",
    tools: "web search · file reader",
  },
  {
    step: "02",
    agent: "Analyst",
    role: "Mengolah dan menguji",
    tools: "calculator · summarizer",
  },
  {
    step: "03",
    agent: "Writer",
    role: "Menyusun laporan akhir",
    tools: "summarizer · translator",
  },
];

function HowItWorks() {
  return (
    <section id="cara-kerja" className="border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="flex items-baseline justify-between border-b border-line pb-5">
          <h2 className="font-serif text-3xl tracking-tight text-ink">Cara kerja timnya</h2>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500 sm:block">
            02 — Cara kerja
          </p>
        </div>

        <ol className="grid gap-px bg-line md:grid-cols-3">
          {PIPELINE.map((p) => (
            <li key={p.step} className="bg-white p-6 lg:p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-stone-400">{p.step}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-500">
                  {p.tools}
                </span>
              </div>
              <h3 className="mt-5 text-[15px] font-semibold text-ink">{p.agent}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-stone-600">{p.role}.</p>
            </li>
          ))}
        </ol>

        <p className="mt-8 max-w-2xl border-l-2 border-accent pl-4 text-[13.5px] leading-relaxed text-stone-600">
          Setiap langkah menghasilkan jejak eksekusi plus metrik token dan durasi —
          sehingga hasil agen bisa diaudit, dihitung biayanya, dan diperbaiki
          langkah demi langkah.
        </p>
      </div>
    </section>
  );
}

const DEMO_MISSIONS: { title: string; obj: string; note: string }[] = [
  {
    title: "Tren AI Indonesia 2025",
    obj: "Kumpulkan data ekosistem AI Indonesia lalu susun ringkasan eksekutif tiga poin.",
    note: "12 langkah · riset → sintesis → laporan",
  },
  {
    title: "Biaya-manfaat migrasi cloud",
    obj: "Bandingkan TCO on-premise vs cloud tiga tahun, rekomendasikan opsinya.",
    note: "11 langkah · baca data → kalkulasi → laporan",
  },
  {
    title: "Laporan risiko proyek",
    obj: "Identifikasi lima risiko teratas dan susun rencana mitigasinya.",
    note: "9 langkah · benchmark → skoring → laporan",
  },
];

function DemoMissions() {
  return (
    <section id="demo" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="flex items-baseline justify-between border-b border-line pb-5">
          <h2 className="font-serif text-3xl tracking-tight text-ink">Misi yang sudah tertangani</h2>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500 sm:block">
            03 — Demo
          </p>
        </div>

        <div className="mt-0 grid gap-5 md:grid-cols-3">
          {DEMO_MISSIONS.map((m) => (
            <article
              key={m.title}
              className="flex flex-col rounded-lg border border-line bg-white p-6 transition hover:border-stone-300"
            >
              <h3 className="text-[15px] font-semibold text-ink">{m.title}</h3>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-stone-600">{m.obj}</p>
              <p className="mt-4 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400">
                {m.note}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaBand({
  googleEnabled,
  loading,
  onGoogle,
  onDemo,
}: {
  googleEnabled: boolean;
  loading: "google" | "demo" | null;
  onGoogle: () => void;
  onDemo: () => void;
}) {
  return (
    <section className="relative overflow-hidden bg-night text-paper">
      <div className="dotgrid-night absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-5 py-20 text-center lg:px-8">
        <h2 className="font-serif text-[2.2rem] leading-tight tracking-tight text-paper md:text-[2.6rem]">
          Coba konsolnya langsung.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-stone-300">
          Masuk dengan Google untuk membuka workspace, atau pakai akses demo
          tanpa kredensial.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoogle}
            disabled={loading !== null || !googleEnabled}
            className="inline-flex items-center gap-2.5 rounded-md bg-paper px-5 py-3 text-sm font-medium text-night transition hover:bg-white disabled:opacity-50"
          >
            <GoogleMark />
            {loading === "google" ? "Mengalihkan ke Google…" : "Masuk dengan Google"}
          </button>
          <button
            type="button"
            onClick={onDemo}
            disabled={loading !== null}
            className="inline-flex items-center gap-2 rounded-md border border-stone-600 px-5 py-3 text-sm text-stone-200 transition hover:border-stone-300 disabled:opacity-50"
          >
            {loading === "demo" ? "Masuk…" : "Masuk mode demo"}
          </button>
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-end md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-2.5 text-ink">
            <TriadMark className="h-6 w-6" />
            <span className="text-[15px] font-semibold tracking-tight">AgentBoard</span>
          </div>
          <p className="mt-3 max-w-sm text-xs leading-relaxed text-stone-500">
            Konsol Orkestrasi &amp; Manajemen Tim AI Agent — dibangun dengan
            Next.js, Tailwind, NextAuth, dan Prisma.
          </p>
        </div>
        <div className="text-xs leading-relaxed text-stone-500 md:text-right">
          <p>
            Portofolio <span className="font-medium text-ink">{PROFILE_DUMMY.nama}</span> —{" "}
            {PROFILE_DUMMY.jabatan}
          </p>
          <a
            href={PROFILE_DUMMY.linkedin}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-accent underline decoration-accent/30 underline-offset-2 transition hover:decoration-accent"
          >
            {PROFILE_DUMMY.linkedin.replace("https://www.", "")}
          </a>
          <p className="mt-2 font-mono text-[10px] text-stone-400">© 2026 — v1.0</p>
        </div>
      </div>
    </footer>
  );
}

/* =========================================================
   Halaman landing utama (gerbang masuk konsol)
   ========================================================= */

export function LandingView() {
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [loading, setLoading] = useState<"google" | "demo" | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setGoogleEnabled(Boolean(d.googleEnabled));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleGoogle = () => {
    if (!googleEnabled) return;
    setLoading("google");
    void signIn("google", { callbackUrl: "/dashboard" });
  };

  const handleDemo = () => {
    setLoading("demo");
    void signIn("demo", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Navbar googleEnabled={googleEnabled} loading={loading} onGoogle={handleGoogle} />
      <main className="flex-1">
        <Hero googleEnabled={googleEnabled} loading={loading} onGoogle={handleGoogle} onDemo={handleDemo} />
        <Features />
        <HowItWorks />
        <DemoMissions />
        <CtaBand googleEnabled={googleEnabled} loading={loading} onGoogle={handleGoogle} onDemo={handleDemo} />
      </main>
      <LandingFooter />
    </div>
  );
}
