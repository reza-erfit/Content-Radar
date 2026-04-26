"use client";

import { useState } from "react";

const statuses = ["NEW", "SAVED", "SCRIPTED", "RECORDING", "POSTED", "ARCHIVED"];

export function StatusUpdater({ ideaId, initialStatus }: { ideaId: string; initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);

  async function update(next: string) {
    setStatus(next);
    await fetch(`/api/ideas/${ideaId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next })
    });
  }

  return (
    <select
      value={status}
      onChange={(e) => update(e.target.value)}
      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50"
    >
      {statuses.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
