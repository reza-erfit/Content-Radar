import { env } from "@/lib/env";
import type { SourceInput } from "@/lib/types";

export async function collectXSources(): Promise<SourceInput[]> {
  if (!env.X_BEARER_TOKEN) return [];

  const url = new URL("https://api.x.com/2/tweets/search/recent");
  url.searchParams.set("query", env.X_SEARCH_QUERY);
  url.searchParams.set("max_results", "25");
  url.searchParams.set("tweet.fields", "created_at,author_id,public_metrics,lang");
  url.searchParams.set("expansions", "author_id");
  url.searchParams.set("user.fields", "username,name");

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${env.X_BEARER_TOKEN}` }
    });
    if (!response.ok) throw new Error(await response.text());

    const json = await response.json();
    const users = new Map<string, { username?: string; name?: string }>();
    for (const user of json.includes?.users ?? []) users.set(user.id, user);

    return (json.data ?? []).map((tweet: any): SourceInput => {
      const user = users.get(tweet.author_id);
      const username = user?.username ?? tweet.author_id;
      return {
        platform: "x",
        url: `https://x.com/${username}/status/${tweet.id}`,
        title: tweet.text.slice(0, 120),
        author: username,
        publishedAt: tweet.created_at ? new Date(tweet.created_at) : null,
        rawText: tweet.text,
        metrics: tweet.public_metrics ?? {}
      };
    });
  } catch (error) {
    console.warn("X collector failed", error);
    return [];
  }
}
