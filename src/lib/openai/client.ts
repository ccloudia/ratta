import "server-only"

import OpenAI from "openai"

// OpenAI's recommended default, shared by the corrector and the chat.
// `gpt-6.2-sol` is the cheaper everyday option if cost or latency becomes a
// problem. OPENAI_MODEL in .env.local overrides it, for experiments.
const DEFAULT_MODEL = "gpt-6.2-astra"

export function openaiModel() {
  return process.env.OPENAI_MODEL || DEFAULT_MODEL
}

/**
 * Created per request so a rotated key in .env.local takes effect without a
 * restart. One attempt, no retry, so a call stays under the route's
 * maxDuration; the SDK default is 10 minutes with 2 retries.
 */
export function openaiClient(apiKey: string, timeoutMs: number) {
  return new OpenAI({ apiKey, timeout: timeoutMs, maxRetries: 0 })
}

/**
 * The OpenAI key, or undefined when the routes should use their mocks: no
 * key set, or RATTA_MOCK=1 in .env.local (test without spending tokens while
 * keeping the key in place).
 */
export function openaiKey(): string | undefined {
  if (process.env.RATTA_MOCK === "1") return undefined
  return process.env.OPENAI_API_KEY || undefined
}
