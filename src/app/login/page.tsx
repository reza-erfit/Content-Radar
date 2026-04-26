import { redirect } from "next/navigation";
import { login, isAuthed } from "@/lib/auth";

async function loginAction(formData: FormData) {
  "use server";

  const password = String(formData.get("password") ?? "");
  const ok = await login(password);

  if (ok) redirect("/dashboard");
  redirect("/login?error=1");
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAuthed()) redirect("/dashboard");

  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-glow backdrop-blur">
        <div className="mb-8">
          <div className="mb-3 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-200">
            Private Dashboard
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Reza Content Radar</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Masuk ke ruang redaksi harian buat nemuin ide konten yang fresh, valid, dan cocok sama gaya lo.
          </p>
        </div>

        <form action={loginAction} className="space-y-4">
          <label className="block text-sm font-medium text-slate-200">
            Password
            <input
              name="password"
              type="password"
              autoFocus
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none ring-0 transition focus:border-cyan-300/50"
              placeholder="Masukkan password dashboard"
            />
          </label>

          {params.error ? (
            <p className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
              Password salah. Cek lagi .env lo.
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-2xl bg-cyan-300 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200"
          >
            Masuk
          </button>
        </form>
      </div>
    </main>
  );
}
