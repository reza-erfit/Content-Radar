import Parser from "rss-parser";
import { csv, truncate } from "@/lib/utils";
import { env } from "@/lib/env";
import type { SourceInput } from "@/lib/types";

const parser = new Parser();

export async function collectRssSources(): Promise<SourceInput[]> {
  const feeds = csv(env.RSS_FEEDS);
  const results: SourceInput[] = [];

  for (const feedUrl of feeds) {
    try {
      const feed = await parser.parseURL(feedUrl);
      for (const item of feed.items.slice(0, 12)) {
        if (!item.link || !item.title) continue;
        results.push({
          platform: "rss",
          url: item.link,
          title: item.title,
          author: item.creator ?? feed.title ?? null,
          publishedAt: item.isoDate ? new Date(item.isoDate) : null,
          rawText: truncate(`${item.contentSnippet ?? item.content ?? ""}`, 1200),
          metrics: { feed: feed.title, feedUrl }
        });
      }
    } catch (error) {
      console.warn(`RSS collector failed for ${feedUrl}`, error);
    }
  }

  return results;
}
