export type SourceInput = {
  platform: string;
  url: string;
  title: string;
  author?: string | null;
  publishedAt?: Date | null;
  rawText?: string | null;
  metrics?: Record<string, unknown>;
};

export type GeneratedIdea = {
  title: string;
  contentType: string;
  bestPlatform: string;
  trendSignal: string;
  whyNow: string;
  sources: Array<{ title: string; url: string; date?: string | null; proves: string }>;
  angle: string;
  hooks: string[];
  coreMessage: string;
  scriptSkeleton: {
    opening: string;
    context: string;
    twistInsight: string;
    example: string;
    closing: string;
  };
  visualDirection: string;
  carousel?: Array<{ slide: number; text: string; visual: string }>;
  caption: string;
  riskCheck: string;
  confidenceScore: number;
  productionDifficulty: "Low" | "Medium" | "High" | string;
  priority: "Post today" | "Save for later" | "Needs more research" | string;
};
