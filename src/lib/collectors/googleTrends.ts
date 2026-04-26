import Parser from "rss-parser";
import { env } from "@/lib/env";
import type { SourceInput } from "@/lib/types";

const parser = new Parser();

export async function collectGoogleTrendSources(): Promise<SourceInput[]> {
  const geo = env.GOOGLE_TRENDS_GEO || "ID";
  const url = `https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`;

  try {
    const feed = await parser.parseURL(url);
    return feed.items.slice(0, 20).map((item): SourceInput => ({
      platform: "google_trends",
      url: item.link ?? `https://trends.google.com/trends/explore?geo=${geo}&q=${encodeURIComponent(item.title ?? "")}`,
      title: item.title ?? "Google Trends item",
      author: "Google Trends",
      publishedAt: item.isoDate ? new Date(item.isoDate) : null,
      rawText: item.contentSnippet ?? item.content ?? "",
      metrics: { geo, feed: feed.title }
    }));
  } catch (error) {
    console.warn("Google Trends collector failed", error);
    return [];
  }
}
