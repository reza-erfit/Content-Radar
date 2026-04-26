import { env } from "@/lib/env";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class OpenClawClient {
  private baseUrl: string;
  private apiKey?: string;
  private model: string;
  private timeoutMs: number;

  constructor() {
    this.baseUrl = env.OPENCLAW_BASE_URL.replace(/\/$/, "");
    this.apiKey = env.OPENCLAW_API_KEY;
    this.model = env.OPENCLAW_MODEL;
    this.timeoutMs = env.OPENCLAW_TIMEOUT_MS;
  }

  async chat(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {})
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: options?.temperature ?? 0.5,
          max_tokens: options?.maxTokens ?? 4000
        })
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`OpenClaw error ${response.status}: ${text.slice(0, 500)}`);
      }

      const json = await response.json();
      const content = json?.choices?.[0]?.message?.content;

      if (!content || typeof content !== "string") {
        throw new Error("OpenClaw returned empty content");
      }

      return content;
    } finally {
      clearTimeout(timeout);
    }
  }
}

export const openclaw = new OpenClawClient();
