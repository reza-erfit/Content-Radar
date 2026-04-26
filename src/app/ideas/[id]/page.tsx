import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { ScorePill } from "@/components/ScorePill";
import { IdeaActions } from "@/components/IdeaActions";
import { StatusUpdater } from "@/components/StatusUpdater";

export const dynamic = "force-dynamic";

export default async function IdeaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAuth();

  const { id } = await params;
  const idea = await prisma.dailyIdea.findUnique({
    where: { id },
    include: { assets: { orderBy: { createdAt: "desc" } } }
  });

  if (!idea) notFound();

  const hooks = Array.isArray(idea.hooks) ? (idea.hooks as string[]) : [];
  const sources = Array.isArray(idea.sources) ? (idea.sources as any[]) : [];
  const skeleton = idea.scriptSkeleton as any;
  const carousel = Array.isArray(idea.carousel) ? (idea.carousel as any[]) : [];

  return (
    <AppShell>
      <Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_390px]">
        <main className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-glow backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ScorePill score={idea.confidenceScore} />
              <StatusUpdater ideaId={idea.id} initialStatus={idea.status} />
            </div>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white">{idea.title}</h1>
            <p className="mt-4 text-lg leading-8 text-slate-300">{idea.angle}</p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <Info label="Type" value={idea.contentType} />
              <Info label="Platform" value={idea.bestPlatform} />
              <Info label="Priority" value={idea.priority} />
            </div>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <Block title="Trend signal" body={idea.trendSignal} />
            <Block title="Why now" body={idea.whyNow} />
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-glow backdrop-blur">
            <h2 className="text-xl font-semibold text-white">Hooks</h2>
            <div className="mt-4 space-y-3">
              {hooks.map((hook, index) => (
                <div key={index} className="rounded-2xl border border-cyan-300/10 bg-cyan-300/[0.06] p-4 text-cyan-50">
                  “{hook}”
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-glow backdrop-blur">
            <h2 className="text-xl font-semibold text-white">Script skeleton</h2>
            <div className="mt-4 grid gap-3">
              {["opening", "context", "twistInsight", "example", "closing"].map((key) => (
                <div key={key} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{key}</p>
                  <p className="mt-2 leading-6 text-slate-200">{skeleton?.[key]}</p>
                </div>
              ))}
            </div>
          </section>

          <Block title="Visual direction" body={idea.visualDirection} />
          <Block title="Risk check" body={idea.riskCheck} />

          {carousel.length ? (
            <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-glow backdrop-blur">
              <h2 className="text-xl font-semibold text-white">Carousel draft</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {carousel.map((slide, index) => (
                  <div key={index} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Slide {slide.slide ?? index + 1}</p>
                    <p className="mt-2 font-medium text-white">{slide.text}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{slide.visual}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-glow backdrop-blur">
            <h2 className="text-xl font-semibold text-white">Saved assets</h2>
            <div className="mt-4 space-y-4">
              {idea.assets.length ? (
                idea.assets.map((asset) => (
                  <details key={asset.id} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <summary className="cursor-pointer text-sm font-medium text-white">
                      {asset.type} · {asset.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                    </summary>
                    <pre className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{asset.content}</pre>
                  </details>
                ))
              ) : (
                <p className="text-sm text-slate-400">Belum ada asset. Generate script/carousel/verifier dari panel kanan.</p>
              )}
            </div>
          </section>
        </main>

        <aside className="space-y-6">
          <IdeaActions ideaId={idea.id} />

          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
            <h3 className="font-semibold text-white">Sources</h3>
            <div className="mt-4 space-y-3">
              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  className="block rounded-2xl border border-white/10 bg-black/20 p-4 hover:bg-white/[0.04]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium leading-5 text-white">{source.title}</p>
                    <ExternalLink size={14} className="shrink-0 text-slate-500" />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-400">{source.proves}</p>
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
            <h3 className="font-semibold text-white">Caption</h3>
            <p className="mt-3 text-sm leading-6 text-slate-300">{idea.caption}</p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-white">{value}</p>
    </div>
  );
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-glow backdrop-blur">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <p className="mt-3 leading-7 text-slate-300">{body}</p>
    </section>
  );
}
