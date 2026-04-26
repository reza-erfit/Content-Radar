import type { SourceInput } from "@/lib/types";
import { collectRssSources } from "@/lib/collectors/rss";
import { collectYouTubeSources } from "@/lib/collectors/youtube";
import { collectXSources } from "@/lib/collectors/x";
import { collectNewsSources } from "@/lib/collectors/news";
import { collectGoogleTrendSources } from "@/lib/collectors/googleTrends";
import { normalizeUrl } from "@/lib/utils";

export async function collectAllSources(): Promise<SourceInput[]> {
  const batches = await Promise.allSettled([
    collectRssSources(),
    collectYouTubeSources(),
    collectXSources(),
    collectNewsSources(),
    collectGoogleTrendSources()
  ]);

  const flattened = batches.flatMap((batch) => (batch.status === "fulfilled" ? batch.value : []));
  const seen = new Set<string>();

  return flattened.filter((item) => {
    const key = normalizeUrl(item.url);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
