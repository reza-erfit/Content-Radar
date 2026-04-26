import { env } from "@/lib/env";
import type { SourceInput } from "@/lib/types";
import { truncate } from "@/lib/utils";

export async function collectNewsSources(): Promise<SourceInput[]> {
  if (!env.NEWS_API_KEY) return [];

  const url = new URL("https://newsapi.org/v2/everything");
  url.searchParams.set("q", env.NEWS_QUERY);
  url.searchParams.set("language", "en");
  url.searchParams.set("sortBy", "publishedAt");
  url.searchParams.set("pageSize", "30");
  url.searchParams.set("from", new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString());

  try {
    const response = await fetch(url, {
      headers: { "X-Api-Key": env.NEWS_API_KEY }
    });
    if (!response.ok) throw new Error(await response.text());

    const json = await response.json();

    return (json.articles ?? [])
      .filter((article: any) => article?.url && article?.title)
      .map((article: any): SourceInput => ({
        platform: "news",
        url: article.url,
        title: article.title,
        author: article.author ?? article.source?.name ?? null,
        publishedAt: article.publishedAt ? new Date(article.publishedAt) : null,
        rawText: truncate(`${article.description ?? ""}\n${article.content ?? ""}`, 1200),
        metrics: { source: article.source?.name, image: article.urlToImage }
      }));
  } catch (error) {
    console.warn("NewsAPI collector failed", error);
    return [];
  }
}
