export function ScorePill({ score }: { score: number }) {
  const label = score >= 8 ? "Strong" : score >= 6 ? "Good" : "Check";
  const color =
    score >= 8
      ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200"
      : score >= 6
        ? "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
        : "border-amber-300/20 bg-amber-300/10 text-amber-200";

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${color}`}>
      {label} · {score}/10
    </span>
  );
}
