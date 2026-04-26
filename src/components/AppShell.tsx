import Link from "next/link";
import { logout } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Radar, Sparkles, Newspaper, CalendarDays, LogOut } from "lucide-react";

async function logoutAction() {
  "use server";
  await logout();
  redirect("/login");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-white/10 bg-slate-950/60 p-6 backdrop-blur xl:block">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300 text-slate-950">
            <Radar size={22} />
          </div>
          <div>
            <p className="font-semibold text-white">Reza Content Radar</p>
            <p className="text-xs text-slate-400">Daily editorial AI system</p>
          </div>
        </Link>

        <nav className="mt-10 space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm text-white">
            <Sparkles size={18} /> Daily Brief
          </Link>
          <a href="#sources" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
            <Newspaper size={18} /> Sources
          </a>
          <a href="#planner" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
            <CalendarDays size={18} /> Planner
          </a>
        </nav>

        <div className="absolute bottom-6 left-6 right-6 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-sm font-medium text-white">Rule utama</p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Viral boleh. Tapi kalau sumbernya lemah, sistem wajib ngasih tanda bahaya.
          </p>

          <form action={logoutAction} className="mt-4">
            <button className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/10">
              <LogOut size={14} /> Logout
            </button>
          </form>
        </div>
      </aside>

      <main className="xl:pl-72">
        <div className="mx-auto max-w-7xl px-5 py-6 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}
