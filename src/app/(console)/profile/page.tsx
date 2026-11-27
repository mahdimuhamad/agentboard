import { auth } from "@/lib/auth";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STACK = [
  "Next.js 14 (App Router)",
  "TypeScript",
  "Tailwind CSS",
  "NextAuth — Google OAuth",
  "Prisma ORM + SQLite",
  "Recharts",
];

export default async function ProfilePage() {
  const session = await auth();
  if (!session) return null;

  const user = session.user;
  const live = Boolean(process.env.OPENAI_API_KEY);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Profil</h1>
        <p className="mt-1 text-sm text-stone-500">Informasi pengguna workspace dan detail proyek portofolio.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Pengguna Workspace</h2>
          <div className="mt-4 flex items-center gap-4">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" className="h-14 w-14 rounded-full border border-stone-200" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-200 text-lg font-semibold text-stone-600">
                {initials(user?.name ?? "Pengguna")}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-stone-900">{user?.name ?? "Pengguna"}</p>
              <p className="truncate text-sm text-stone-500">{user?.email ?? ""}</p>
              <p className="mt-1 text-xs text-stone-400">Masuk melalui Google OAuth</p>
            </div>
          </div>
          <div className="mt-5 border-t border-stone-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Peran di Proyek</h3>
            <p className="mt-1.5 text-sm text-stone-700">Perancang & pengembang — arsitektur sistem, manajemen tim agen, dan evaluasi hasil.</p>
          </div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-900">Tentang Proyek</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            AgentBoard adalah platform untuk mendefinisikan, mendelegasikan, dan memonitor tim AI agent —
            lengkap dengan jejak eksekusi, pemakaian token, dan laporan evaluasi per misi, layaknya konsol sprint
            untuk tim AI.
          </p>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Teknologi</p>
            <div className="flex flex-wrap gap-1.5">
              {STACK.map((s) => (
                <span key={s} className="rounded-md bg-stone-100 px-2 py-1 text-[11px] font-medium text-stone-600">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-4">
            <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-stone-400"}`} />
            <p className="text-xs text-stone-500">
              Mode eksekusi: {live ? "Live LLM (luaran akhir oleh LLM)" : "Simulasi (jejak realistis tanpa API key)"}
            </p>
          </div>
          <p className="mt-2 text-xs text-stone-400">AgentBoard v1.0.0 — dibangun oleh Mahdi Muhamad.</p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-semibold text-stone-900">Kontak</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <dt className="w-20 text-xs font-medium text-stone-500">Email</dt>
              <dd className="text-sm text-stone-700">Mahdimuhamad001@gmail.com</dd>
            </div>
            <div className="flex items-center gap-3">
              <dt className="w-20 text-xs font-medium text-stone-500">LinkedIn</dt>
              <dd>
                <a
                  href="https://www.linkedin.com/in/mahdi-muhamad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  linkedin.com/in/mahdi-muhamad
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
