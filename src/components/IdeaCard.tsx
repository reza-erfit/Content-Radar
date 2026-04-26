import Link from "next/link";
import { DailyIdea } from "@prisma/client";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { ScorePill } from "@/components/ScorePill";
import { truncate } from "@/lib/utils";

export function IdeaCard({ idea }: { idea: DailyIdea }) {
  const hooks = Array.isArray(idea.hooks) ? (idea.hooks as string[]) : [];

  return (
    <article className="group rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur transition hover:-translate-y-0.5 hover:border-cyan-300/30">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap gap-2">
            <ScorePill score={idea.confidenceScore} />
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              {idea.contentType}
            </span>
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              {idea.status}
            </span>
          </div>

          <h2 className="mt-4 text-xl font-semibold tracking-tight text-white">{idea.title}</h2>
        </div>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-300">{truncate(idea.angle, 220)}</p>

      {hooks[0] ? (
        <div className="mt-4 rounded-2xl border border-cyan-300/10 bg-cyan-300/[0.06] p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/70">Hook</p>
          <p className="mt-2 text-sm font-medium leading-6 text-cyan-50">“{hooks[0]}”</p>
        </div>
      ) : null}

      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <div>
          <p className="text-xs text-slate-500">Why now</p>
          <p className="mt-1 leading-6 text-slate-300">{truncate(idea.whyNow, 160)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Platform</p>
          <p className="mt-1 leading-6 text-slate-300">{idea.bestPlatform}</p>
        </div>
      </div>

      {idea.riskCheck ? (
        <div className="mt-4 flex gap-2 rounded-2xl border border-amber-300/10 bg-amber-300/[0.06] p-3 text-xs leading-5 text-amber-100">
          <AlertTriangle className="mt-0.5 shrink-0" size={14} />
          <span>{truncate(idea.riskCheck, 150)}</span>
        </div>
      ) : null}

      <Link
        href={`/ideas/${idea.id}`}
        className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-200 transition group-hover:gap-3"
      >
        Buka idea card <ArrowRight size={16} />
      </Link>
    </article>
  );
}
