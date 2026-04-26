import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { IdeaCard } from "@/components/IdeaCard";
import { StatCard } from "@/components/StatCard";
import { ManualSourceForm } from "@/components/ManualSourceForm";
import { RunDailyButton } from "@/components/RunDailyButton";
import { toDateKey } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAuth();

  const today = toDateKey();

  const [ideas, sourceCount, postedCount, latestSources] = await Promise.all([
    prisma.dailyIdea.findMany({
      orderBy: [{ date: "desc" }, { confidenceScore: "desc" }, { createdAt: "asc" }],
      take: 30
    }),
    prisma.source.count(),
    prisma.dailyIdea.count({ where: { status: "POSTED" } }),
    prisma.source.findMany({ orderBy: { collectedAt: "desc" }, take: 8 })
  ]);

  const todayIdeas = ideas.filter((idea) => idea.date === today);
  const displayedIdeas = todayIdeas.length ? todayIdeas : ideas;

  const avgScore =
    displayedIdeas.length > 0
      ? Math.round(displayedIdeas.reduce((acc, idea) => acc + idea.confidenceScore, 0) / displayedIdeas.length)
      : 0;

  return (
    <AppShell>
      <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="mb-3 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-200">
            Daily Brief · {today}
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
            Ide konten hari ini, tapi sudah disaring kayak ruang redaksi.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
            Sistem ini ngambil sinyal dari source, ngecek relevansi, lalu nge-rank ide berdasarkan freshness,
            proof, virality, depth, dan kecocokan sama gaya Reza.
          </p>
        </div>

        <RunDailyButton />
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <StatCard label="Ideas loaded" value={displayedIdeas.length} hint="Yang muncul di dashboard sekarang." />
        <StatCard label="Avg confidence" value={`${avgScore}/10`} hint="Rata-rata confidence score." />
        <StatCard label="Sources stored" value={sourceCount} hint="Total source yang sudah masuk database." />
        <StatCard label="Posted" value={postedCount} hint="Ide yang sudah ditandai published." />
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        {displayedIdeas.length ? (
          displayedIdeas.map((idea) => <IdeaCard key={idea.id} idea={idea} />)
        ) : (
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-8 text-slate-300">
            Belum ada ide. Klik <b>Run daily radar</b> setelah .env dan database siap.
          </div>
        )}
      </section>

      <section id="sources" className="mt-10 grid gap-5 lg:grid-cols-[1fr_420px]">
        <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
          <h2 className="text-xl font-semibold text-white">Latest sources</h2>
          <div className="mt-5 divide-y divide-white/10">
            {latestSources.map((source) => (
              <a key={source.id} href={source.url} target="_blank" className="block py-4 hover:bg-white/[0.03]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[11px] uppercase tracking-wide text-slate-400">
                    {source.platform}
                  </span>
                  <span className="text-xs text-slate-500">{source.publishedAt?.toISOString().slice(0, 10) ?? "no date"}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-white">{source.title}</p>
                <p className="mt-1 text-xs text-slate-400">{source.author}</p>
              </a>
            ))}
          </div>
        </div>

        <ManualSourceForm />
      </section>

      <section id="planner" className="mt-10 rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
        <h2 className="text-xl font-semibold text-white">Editorial mix yang sehat</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {["AI News", "Practical Tools", "Mythbusting", "Local Indonesia", "Receh-Smart"].map((item) => (
            <div key={item} className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300">
              {item}
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
