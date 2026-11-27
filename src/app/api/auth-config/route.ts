import { NextResponse } from "next/server";

// Memberi tahu UI: (1) apakah Google OAuth sudah dikonfigurasi (env terisi),
// (2) apakah mesin eksekusi berjalan Mode Live LLM (OPENAI_API_KEY terisi).
export async function GET() {
  return NextResponse.json({
    googleEnabled: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
    liveMode: Boolean(process.env.OPENAI_API_KEY),
  });
}
