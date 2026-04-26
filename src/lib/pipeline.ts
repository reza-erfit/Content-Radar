import { prisma } from "@/lib/db";
import { collectAllSources } from "@/lib/collectors";
import { dailyIdeaPrompt, SYSTEM_PROMPT } from "@/lib/prompts";
import { openclaw } from "@/lib/openclaw";
import { clampScore, normalizeUrl, safeJsonParse, toDateKey, truncate } from "@/lib/utils";
import type { GeneratedIdea, SourceInput } from "@/lib/types";

type DailyRunResult = {
  dateKey: string;
  collected: number;
  savedSources: number;
  ideasCreated: number;
  usedFallback: boolean;
};

async function saveSources(inputs: SourceInput[]) {
  const saved = [];

  for (const input of inputs) {
    const url = normalizeUrl(input.url);
    const source = await prisma.source.upsert({
      where: { url },
      update: {
        title: input.title,
        author: input.author ?? undefined,
        publishedAt: input.publishedAt ?? undefined,
        rawText: input.rawText ?? undefined,
        metrics: input.metrics ?? undefined,
        collectedAt: new Date()
      },
      create: {
        platform: input.platform,
        url,
        title: input.title,
        author: input.author ?? undefined,
        publishedAt: input.publishedAt ?? undefined,
        rawText: input.rawText ?? undefined,
        metrics: input.metrics ?? undefined
      }
    });

    saved.push(source);
  }

  return saved;
}

function packSourcesForPrompt(sources: Awaited<ReturnType<typeof saveSources>>) {
  const slim = sources.slice(0, 80).map((source) => ({
    id: source.id,
    platform: source.platform,
    title: source.title,
    url: source.url,
    author: source.author,
    publishedAt: source.publishedAt?.toISOString() ?? null,
    rawText: truncate(source.rawText, 650),
    metrics: source.metrics
  }));

  return JSON.stringify(slim, null, 2);
}

function fallbackIdeas(dateKey: string, sources: Awaited<ReturnType<typeof saveSources>>): GeneratedIdea[] {
  const usableSources = sources.slice(0, 6).map((s) => ({
    title: s.title,
    url: s.url,
    date: s.publishedAt?.toISOString() ?? null,
    proves: `Sinyal dari ${s.platform}: ${truncate(s.rawText || s.title, 140)}`
  }));

  const src = usableSources.length ? usableSources : [
    {
      title: "Manual fallback",
      url: "https://example.com",
      date: dateKey,
      proves: "Belum ada API source aktif. Isi .env untuk mengaktifkan collector."
    }
  ];

  return [
    {
      title: "AI Tools Baru Itu Bukan Berarti Langsung Wajib Dipakai",
      contentType: "Reels/TikTok",
      bestPlatform: "Instagram Reels + TikTok",
      trendSignal: "Banyak update tools AI muncul harian; perlu difilter mana yang benar-benar berguna.",
      whyNow: "Audiens makin kebanjiran update AI dan butuh kurator yang jernih.",
      sources: src,
      angle: "Bukan semua tools AI baru layak dicoba. Yang penting: problem apa yang dia selesaikan, bukan seberapa futuristik demonya.",
      hooks: [
        "Stop nyobain semua tools AI baru.",
        "Tools AI baru tiap hari. Tapi yang beneran kepake? Nggak sebanyak itu.",
        "Masalah terbesar AI sekarang bukan kurang tools. Tapi kebanyakan tools."
      ],
      coreMessage: "Audiens perlu framework memilih tools AI: use-case, reliability, biaya, dan workflow fit.",
      scriptSkeleton: {
        opening: "Stop nyobain semua tools AI cuma karena FYP bilang ini gila.",
        context: "Sekarang tiap hari ada tools AI baru yang ngakunya bisa bikin kerjaan selesai 10x lebih cepat.",
        twistInsight: "Tapi tools yang bagus bukan yang paling heboh, melainkan yang masuk ke workflow lo tanpa bikin hidup makin ribet.",
        example: "Kalau lo content creator, tools yang penting bukan cuma generate gambar, tapi bisa bantu riset, script, editing, dan distribusi.",
        closing: "AI yang powerful itu bukan yang paling viral. Tapi yang paling sering lo pakai tanpa sadar."
      },
      visualDirection: "Cut cepat berbagai UI tools AI, overlay checklist: use-case, output quality, cost, workflow, risk.",
      carousel: [
        { slide: 1, text: "Jangan coba semua tools AI baru.", visual: "Tumpukan logo AI memenuhi layar" },
        { slide: 2, text: "Yang viral belum tentu berguna.", visual: "Grafik hype vs usefulness" },
        { slide: 3, text: "Tanya: ini menyelesaikan problem apa?", visual: "Checklist problem" },
        { slide: 4, text: "Tanya: output-nya bisa dipakai beneran?", visual: "Before/after workflow" },
        { slide: 5, text: "Tanya: cost dan waktunya masuk akal?", visual: "Kalkulator kredit AI" },
        { slide: 6, text: "AI terbaik = yang nyatu ke workflow.", visual: "Pipeline content creator" },
        { slide: 7, text: "Mau gue bikin framework pilih tools AI?", visual: "CTA komentar" }
      ],
      caption: "Tools AI baru bukan masalah. Yang masalah: kita sering lebih sibuk nyobain tools daripada nyelesain kerjaan.",
      riskCheck: "Fallback idea. Perlu diganti dengan sumber real-time setelah API keys aktif.",
      confidenceScore: 6,
      productionDifficulty: "Low",
      priority: "Post today"
    }
  ];
}

function normalizeIdea(idea: any): GeneratedIdea {
  return {
    title: String(idea.title ?? "Untitled idea"),
    contentType: String(idea.contentType ?? "Reels/TikTok"),
    bestPlatform: String(idea.bestPlatform ?? "Instagram + TikTok"),
    trendSignal: String(idea.trendSignal ?? ""),
    whyNow: String(idea.whyNow ?? ""),
    sources: Array.isArray(idea.sources) ? idea.sources : [],
    angle: String(idea.angle ?? ""),
    hooks: Array.isArray(idea.hooks) ? idea.hooks.map(String).slice(0, 5) : [],
    coreMessage: String(idea.coreMessage ?? ""),
    scriptSkeleton: {
      opening: String(idea.scriptSkeleton?.opening ?? ""),
      context: String(idea.scriptSkeleton?.context ?? ""),
      twistInsight: String(idea.scriptSkeleton?.twistInsight ?? ""),
      example: String(idea.scriptSkeleton?.example ?? ""),
      closing: String(idea.scriptSkeleton?.closing ?? "")
    },
    visualDirection: String(idea.visualDirection ?? ""),
    carousel: Array.isArray(idea.carousel) ? idea.carousel : [],
    caption: String(idea.caption ?? ""),
    riskCheck: String(idea.riskCheck ?? ""),
    confidenceScore: clampScore(idea.confidenceScore, 5),
    productionDifficulty: String(idea.productionDifficulty ?? "Medium"),
    priority: String(idea.priority ?? "Save for later")
  };
}

async function generateIdeas(dateKey: string, savedSources: Awaited<ReturnType<typeof saveSources>>) {
  const sourcePack = packSourcesForPrompt(savedSources);

  if (!process.env.OPENCLAW_API_KEY && !process.env.OPENCLAW_BASE_URL) {
    return { ideas: fallbackIdeas(dateKey, savedSources), usedFallback: true };
  }

  try {
    const content = await openclaw.chat(
      [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: dailyIdeaPrompt(sourcePack, dateKey) }
      ],
      { temperature: 0.45, maxTokens: 7500 }
    );

    const parsed = safeJsonParse<{ ideas: any[] }>(content, { ideas: [] });
    const ideas = (parsed.ideas ?? []).slice(0, 10).map(normalizeIdea);

    if (!ideas.length) {
      return { ideas: fallbackIdeas(dateKey, savedSources), usedFallback: true };
    }

    return { ideas, usedFallback: false };
  } catch (error) {
    console.warn("AI generation failed, using fallback idea", error);
    return { ideas: fallbackIdeas(dateKey, savedSources), usedFallback: true };
  }
}

async function saveIdeas(dateKey: string, ideas: GeneratedIdea[]) {
  await prisma.dailyIdea.deleteMany({ where: { date: dateKey, status: "NEW" } });

  let count = 0;
  for (const idea of ideas) {
    await prisma.dailyIdea.create({
      data: {
        date: dateKey,
        title: idea.title,
        contentType: idea.contentType,
        bestPlatform: idea.bestPlatform,
        trendSignal: idea.trendSignal,
        whyNow: idea.whyNow,
        sources: idea.sources,
        angle: idea.angle,
        hooks: idea.hooks,
        coreMessage: idea.coreMessage,
        scriptSkeleton: idea.scriptSkeleton,
        visualDirection: idea.visualDirection,
        carousel: idea.carousel ?? [],
        caption: idea.caption,
        riskCheck: idea.riskCheck,
        confidenceScore: idea.confidenceScore,
        productionDifficulty: idea.productionDifficulty,
        priority: idea.priority
      }
    });
    count += 1;
  }

  return count;
}

export async function runDailyPipeline(): Promise<DailyRunResult> {
  const dateKey = toDateKey();
  const collected = await collectAllSources();
  const savedSources = await saveSources(collected);

  // Use both freshly collected sources and recent manual/saved sources.
  // This makes manual TikTok/Instagram links useful even when platform APIs are not available.
  const recentSources = await prisma.source.findMany({
    where: {
      collectedAt: {
        gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7)
      }
    },
    orderBy: { collectedAt: "desc" },
    take: 100
  });

  const { ideas, usedFallback } = await generateIdeas(dateKey, recentSources);
  const ideasCreated = await saveIdeas(dateKey, ideas);

  return {
    dateKey,
    collected: collected.length,
    savedSources: savedSources.length,
    ideasCreated,
    usedFallback
  };
}
