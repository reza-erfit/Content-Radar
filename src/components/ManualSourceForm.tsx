"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

export function ManualSourceForm() {
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Saving…");

    const response = await fetch("/api/sources/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, note })
    });

    if (response.ok) {
      setUrl("");
      setNote("");
      setStatus("Saved. Source ini akan kebaca di run berikutnya.");
    } else {
      setStatus("Gagal save. Cek URL/source.");
    }
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200">
          <Plus size={18} />
        </div>
        <div>
          <h3 className="font-semibold text-white">Tambah source manual</h3>
          <p className="text-xs text-slate-400">Tempel link TikTok/IG/X/YouTube yang lo nemu sendiri.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50"
        />
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Catatan: kenapa ini menarik?"
          rows={3}
          className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50"
        />
        <button className="rounded-2xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
          Save source
        </button>
        {status ? <p className="text-xs text-slate-300">{status}</p> : null}
      </div>
    </form>
  );
}
