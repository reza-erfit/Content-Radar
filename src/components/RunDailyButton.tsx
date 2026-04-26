"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

export function RunDailyButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/cron/daily", { method: "POST" });
    const json = await response.json().catch(() => ({}));

    setLoading(false);

    if (!response.ok) {
      setMessage(json.error ?? "Gagal run daily radar.");
      return;
    }

    setMessage(`Done: ${json.ideasCreated ?? 0} ideas · ${json.savedSources ?? 0} sources`);
    window.setTimeout(() => window.location.reload(), 900);
  }

  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <button
        onClick={run}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        {loading ? "Running radar…" : "Run daily radar"}
      </button>
      {message ? <p className="text-xs text-slate-400">{message}</p> : null}
    </div>
  );
}
