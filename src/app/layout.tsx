import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const serifDisplay = Source_Serif_4({
  variable: "--font-serif-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgentBoard — Konsol Orkestrasi & Manajemen Tim AI Agent",
  description:
    "Platform untuk mendefinisikan, mendelegasikan, dan memonitor tim AI Agent — lengkap dengan jejak eksekusi, pemakaian token per agen, dan laporan evaluasi otomatis.",
  keywords: [
    "AI Agent",
    "orkestrasi AI",
    "manajemen tim AI",
    "multi-agent",
    "LLM",
    "Next.js",
    "portofolio",
  ],
  authors: [{ name: "Mahdi Muhamad" }],
  openGraph: {
    title: "AgentBoard — Konsol Tim AI Agent",
    description:
      "Delegasikan misi ke tim AI agent, pantau trace eksekusi, token, durasi, dan laporan evaluasi.",
    siteName: "AgentBoard",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body
        className={`${inter.variable} ${plexMono.variable} ${serifDisplay.variable} bg-paper font-sans text-ink antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
