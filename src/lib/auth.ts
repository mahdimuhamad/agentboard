import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

// Data profil pemilik portofolio — dipakai oleh sesi demo & tampilan UI.
export const PROFILE_DUMMY = {
  nama: "Mahdi Muhamad",
  email: "Mahdimuhamad001@gmail.com",
  linkedin: "https://www.linkedin.com/in/mahdi-muhamad",
  jabatan: "AI Development Lead",
  perusahaan: "PT Neuronworks Indonesia",
  namaProject: "AgentBoard — Konsol Orkestrasi & Manajemen Tim AI Agent",
};

const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const authOptions: NextAuthOptions = {
  // Sesi JWT — tanpa adapter basis data (tidak ada tabel NextAuth di skema).
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    // Login Google (OAuth 2.0) — gerbang utama. Aktif otomatis setelah
    // GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET diisi (.env lokal / Vercel).
    ...(googleConfigured
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          }),
        ]
      : []),
    CredentialsProvider({
      id: "demo",
      name: "Demo Access",
      credentials: {},
      async authorize() {
        // Akses demo — agar aplikasi dapat dijelajahi tanpa kredensial Google
        // (mis. reviewer portofolio). Identitas dummy profil pemilik.
        return {
          id: "agentboard-demo-user",
          name: PROFILE_DUMMY.nama,
          email: PROFILE_DUMMY.email,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.name = user.name ?? PROFILE_DUMMY.nama;
        token.email = user.email ?? PROFILE_DUMMY.email;
        token.role = PROFILE_DUMMY.jabatan;
        token.company = PROFILE_DUMMY.perusahaan;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.name = token.name as string;
        session.user.email = token.email as string;
        session.user.role = token.role as string;
        session.user.company = token.company as string;
      }
      return session;
    },
  },
  pages: { signIn: "/" },
};

export function auth() {
  return getServerSession(authOptions);
}
