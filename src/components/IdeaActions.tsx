"use client";

import { useState } from "react";
import { Loader2, FileText, Images, ShieldCheck } from "lucide-react";

export function IdeaActions({ ideaId }: { ideaId: string }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);

  async function run(type: "script" | "carousel" | "verify") {
    setLoading(type);
    setOutput(null);

    const response = await fetch(`/api/ideas/${ideaId}/${type}`, { method: "POST" });
    const json = await response.json();
    setLoading(null);

    if (!response.ok) {
      setOutput(json.error ?? "Gagal generate.");
      return;
    }

    setOutput(json.content);
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
      <h3 className="font-semibold text-white">Generate asset</h3>
      <p className="mt-1 text-sm text-slate-400">Pilih output lanjutan dari idea card ini.</p>

      <div className="mt-5 flex flex-wrap gap-3">
        <button onClick={() => run("script")} className="inline-flex items-center gap-2 rounded-2xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950">
          {loading === "script" ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}
          Script
        </button>
        <button onClick={() => run("carousel")} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10">
          {loading === "carousel" ? <Loader2 className="animate-spin" size={16} /> : <Images size={16} />}
          Carousel
        </button>
        <button onClick={() => run("verify")} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10">
          {loading === "verify" ? <Loader2 className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
          Verify
        </button>
      </div>

      {output ? (
        <pre className="mt-5 max-h-[520px] overflow-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/30 p-4 text-sm leading-6 text-slate-200">
          {output}
        </pre>
      ) : null}
    </div>
  );
}
