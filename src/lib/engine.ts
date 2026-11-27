// Mesin eksekusi misi AgentBoard.
// - Mode Simulasi (default): jejak eksekusi (langkah, token, durasi) dihasilkan
//   secara deterministik dari seed sehingga demo selalu hidup tanpa API key.
// - Mode Live (opsional): luaran akhir misi dihasilkan LLM melalui OpenAI API;
//   jika panggilan gagal, otomatis jatuh kembali ke Mode Simulasi.

export type SimAgent = {
  id: string;
  name: string;
  role: string;
  tools: string[];
};

export type SimStep = {
  stepOrder: number;
  agentId: string | null;
  agentName: string;
  action: "rencana" | "tool" | "analisis" | "serah-terima" | "luaran";
  toolName: string | null;
  input: string | null;
  output: string | null;
  tokens: number;
  durationMs: number;
  status: "selesai" | "gagal";
};

export type RunResult = {
  steps: SimStep[];
  status: "completed" | "failed";
  tokens: number;
  durationMs: number;
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ri(r: () => number, min: number, max: number): number {
  return Math.floor(r() * (max - min + 1)) + min;
}

export function generateSteps(opts: {
  title: string;
  objective: string;
  agents: SimAgent[];
  seed: string;
  forceFail?: boolean;
  forcePass?: boolean;
}): RunResult {
  const agents = opts.agents;
  if (agents.length === 0) {
    return { steps: [], status: "failed", tokens: 0, durationMs: 0 };
  }

  const r = mulberry32(hashString(opts.seed));
  const willFail = opts.forceFail ? true : opts.forcePass ? false : r() < 0.12;
  const tujuan = opts.objective.trim();

  const steps: SimStep[] = [];
  let order = 0;
  const n = agents.length;

  agents.forEach((agent, i) => {
    const isLast = i === n - 1;
    const next = agents[i + 1];

    // Langkah 1: rencana kerja
    steps.push({
      stepOrder: ++order,
      agentId: agent.id,
      agentName: agent.name,
      action: "rencana",
      toolName: null,
      input: `Tujuan misi: "${tujuan}"`,
      output: `Rencana kerja ${agent.name}: (1) uraikan tujuan menjadi pertanyaan kunci, (2) kumpulkan bahan dengan ${
        agent.tools.length > 0 ? agent.tools[0] : "penalaran internal"
      }, (3) susun temuan untuk tahap berikutnya.`,
      tokens: ri(r, 90, 180),
      durationMs: ri(r, 400, 900),
      status: "selesai",
    });

    // Langkah 2: pemanggilan tool
    if (agent.tools.length > 0) {
      const tool = agent.tools[i % agent.tools.length];
      steps.push({
        stepOrder: ++order,
        agentId: agent.id,
        agentName: agent.name,
        action: "tool",
        toolName: tool,
        input: `Panggilan ${tool} dengan parameter dari rencana kerja.`,
        output: `${tool} mengembalikan ${ri(r, 5, 14)} item; ${ri(r, 2, 6)} di antaranya lolos penyaringan relevansi.`,
        tokens: ri(r, 180, 420),
        durationMs: ri(r, 700, 1800),
        status: "selesai",
      });
    }

    // Langkah 3: analisis
    steps.push({
      stepOrder: ++order,
      agentId: agent.id,
      agentName: agent.name,
      action: "analisis",
      toolName: null,
      input: null,
      output: `Temuan utama: (a) bahan cukup untuk pengambilan keputusan, (b) ${ri(
        r,
        2,
        4
      )} pola konsisten teridentifikasi, (c) ${ri(r, 1, 2)} anomali perlu verifikasi lanjutan.`,
      tokens: ri(r, 140, 300),
      durationMs: ri(r, 500, 1200),
      status: "selesai",
    });

    // Langkah 4: serah terima antar-agen, atau luaran akhir
    if (!isLast && next) {
      steps.push({
        stepOrder: ++order,
        agentId: agent.id,
        agentName: agent.name,
        action: "serah-terima",
        toolName: null,
        input: null,
        output: `Konteks, asumsi, dan daftar temuan diserahkan kepada ${next.name} untuk tahap ${next.role.toLowerCase()}.`,
        tokens: ri(r, 60, 120),
        durationMs: ri(r, 200, 500),
        status: "selesai",
      });
    } else {
      steps.push({
        stepOrder: ++order,
        agentId: agent.id,
        agentName: agent.name,
        action: "luaran",
        toolName: null,
        input: null,
        output: `Luaran akhir misi "${opts.title}": setelah ${order} langkah eksekusi lintas ${n} agen, tujuan misi tercapai dengan tiga kesimpulan utama. Rekomendasi tindak lanjut disarankan dalam 14 hari ke depan dengan pemilik keputusan yang jelas.`,
        tokens: ri(r, 220, 420),
        durationMs: ri(r, 600, 1400),
        status: "selesai",
      });
    }
  });

  let status: "completed" | "failed" = "completed";
  if (willFail) {
    const failIndex = ri(r, 1, Math.max(1, steps.length - 2));
    const failedStep = steps[failIndex];
    failedStep.status = "gagal";
    failedStep.output =
      "Eksekusi terhenti: batas waktu terlampaui saat memanggil tool. Misi ditandai gagal dan dapat dijalankan ulang.";
    steps.splice(failIndex + 1);
    status = "failed";
  }

  const tokens = steps.reduce((acc, s) => acc + s.tokens, 0);
  const durationMs = steps.reduce((acc, s) => acc + s.durationMs, 0);
  return { steps, status, tokens, durationMs };
}

export async function liveFinalOutput(title: string, objective: string): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Kamu adalah agen penulis laporan akhir dalam sebuah tim AI agent. Balas dengan bahasa Indonesia, ringkas, maksimal 4 kalimat.",
          },
          {
            role: "user",
            content: `Tulis luaran akhir untuk misi berjudul "${title}" dengan tujuan: ${objective}`,
          },
        ],
        max_tokens: 400,
        temperature: 0.7,
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const text: unknown = data?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim().length > 0 ? text.trim() : null;
  } catch {
    return null;
  }
}
