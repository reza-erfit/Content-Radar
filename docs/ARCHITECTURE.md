# Architecture

```text
Collectors
  ↓
Source table
  ↓
Daily pipeline
  ↓
OpenClaw analysis
  ↓
DailyIdea table
  ↓
Dashboard
  ↓
Script / carousel / verifier generation
```

## Collector layer

Collector mengambil data dari:

- RSS
- YouTube Data API
- X Recent Search API
- NewsAPI
- Google Trends RSS
- Manual source input

Semua source dinormalisasi ke format:

```ts
type SourceInput = {
  platform: string;
  url: string;
  title: string;
  author?: string | null;
  publishedAt?: Date | null;
  rawText?: string | null;
  metrics?: Record<string, unknown>;
};
```

## AI layer

AI layer memanggil OpenClaw:

```text
OPENCLAW_BASE_URL/v1/chat/completions
```

Dengan model:

```text
OPENCLAW_MODEL=openclaw/default
```

## Output layer

Setiap idea punya:

- title
- contentType
- bestPlatform
- trendSignal
- whyNow
- sources
- angle
- hooks
- coreMessage
- scriptSkeleton
- visualDirection
- carousel
- caption
- riskCheck
- confidenceScore
- productionDifficulty
- priority
- status
```
