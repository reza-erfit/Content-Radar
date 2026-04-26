import { env, csv } from "@/lib/env";
import type { SourceInput } from "@/lib/types";

export async function collectYouTubeSources(): Promise<SourceInput[]> {
  if (!env.YOUTUBE_API_KEY) return [];

  const keywords = csv(env.YOUTUBE_KEYWORDS);
  const results: SourceInput[] = [];

  for (const q of keywords.slice(0, 8)) {
    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.searchParams.set("part", "snippet");
    url.searchParams.set("q", q);
    url.searchParams.set("type", "video");
    url.searchParams.set("order", "date");
    url.searchParams.set("maxResults", "6");
    url.searchParams.set("publishedAfter", new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString());
    url.searchParams.set("key", env.YOUTUBE_API_KEY);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(await response.text());
      const json = await response.json();

      for (const item of json.items ?? []) {
        const id = item?.id?.videoId;
        const snippet = item?.snippet;
        if (!id || !snippet?.title) continue;

        results.push({
          platform: "youtube",
          url: `https://www.youtube.com/watch?v=${id}`,
          title: snippet.title,
          author: snippet.channelTitle ?? null,
          publishedAt: snippet.publishedAt ? new Date(snippet.publishedAt) : null,
          rawText: snippet.description ?? "",
          metrics: {
            query: q,
            channelId: snippet.channelId,
            thumbnail: snippet.thumbnails?.high?.url ?? snippet.thumbnails?.default?.url
          }
        });
      }
    } catch (error) {
      console.warn(`YouTube collector failed for query "${q}"`, error);
    }
  }

  return results;
}
