import OpenAI from "openai"

import { mockCorrect } from "@/lib/correction/mock-correct"
import { CorrectionError, openaiCorrect } from "@/lib/correction/openai-correct"
import {
  MAX_TEXT_LENGTH,
  TONES,
  type CorrectionEvent,
  type Suggestion,
  type Tone,
} from "@/lib/correction/types"
import { getSlips, libraryWriter } from "@/lib/library"
import { openaiKey } from "@/lib/openai/client"
import { countUse } from "@/lib/usage"
import { getVoiceProfile } from "@/lib/voice"

// A correction usually takes 8–10 s; 5,000 characters full of mistakes took 55 s.
export const maxDuration = 120

// Spacing between mock suggestions, so the streaming UI is visible without a key.
const MOCK_STEP_MS = 250

/**
 * POST /api/correct  { text: string, tone: Tone }
 *
 * Invalid input gets a plain JSON `{ error }` with a 4xx status. Otherwise the
 * response is a stream of `CorrectionEvent`s, one JSON object per line: each
 * suggestion as soon as it's ready, then `done` with the full result, or
 * `error` with a message that is safe to show.
 *
 * Uses OpenAI when OPENAI_API_KEY is set, and the pattern-based mock otherwise
 * or when RATTA_MOCK=1. The `x-ratta-corrector` response header says which
 * one ran.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return fail("Invalid request.", 400)
  }

  const { text, tone } = (body ?? {}) as { text?: unknown; tone?: unknown }
  if (typeof text !== "string" || !text.trim()) return fail("Write some text first.", 400)
  if (text.length > MAX_TEXT_LENGTH) {
    return fail(`Texts can be up to ${MAX_TEXT_LENGTH.toLocaleString("en")} characters.`, 413)
  }
  if (typeof tone !== "string" || !TONES.includes(tone as Tone)) return fail("Unknown tone.", 400)

  // Pasted text can carry decomposed å/ä/ö; the model quotes composed ones,
  // so normalise before matching phrases back to offsets. The client
  // normalises the same way, so streamed offsets match its copy of the text.
  const input = text.normalize("NFC")
  const apiKey = openaiKey()
  // Daily limit; the free mock doesn't count.
  const limitReached = apiKey ? await countUse("correct") : null
  if (limitReached) return fail(limitReached, 429)
  const encoder = new TextEncoder()
  // Logged in: each change is also saved to My library just before the result is sent.
  const saveToLibrary = await libraryWriter()
  // My voice: the user's own instructions, as written, win over the style read from their texts.
  const profile = tone === "like-me" ? await getVoiceProfile().catch(() => null) : null
  const voice = profile ? voiceFor(profile.description, profile.styleGuide) : undefined
  // Words the user has mistyped before: mistyped again, they're spelling mistakes to learn, not typos.
  const slips = await getSlips(input).catch(() => [])

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: CorrectionEvent) => {
        // The client may have gone away (new tone, "New text"); nothing to do then.
        if (request.signal.aborted) return
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"))
        } catch {}
      }
      const onSuggestion = (suggestion: Suggestion) => send({ type: "suggestion", suggestion })

      try {
        const result = apiKey
          ? await openaiCorrect(input, tone as Tone, apiKey, {
              onSuggestion,
              signal: request.signal,
              voice,
              slips,
            })
          : await streamMock(input, tone as Tone, onSuggestion, slips)
        // Saved before `done`, while the stream is still open.
        await saveToLibrary?.(result).catch((error) => console.error("[library] save failed", error))
        send({ type: "done", result })
      } catch (error) {
        if (!request.signal.aborted) send({ type: "error", error: userMessage(error) })
      } finally {
        try {
          controller.close()
        } catch {}
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "x-ratta-corrector": apiKey ? "openai" : "mock",
    },
  })
}

async function streamMock(text: string, tone: Tone, onSuggestion: (s: Suggestion) => void, slips: string[]) {
  const result = await mockCorrect(text, tone, slips)
  for (const suggestion of result.suggestions) {
    onSuggestion(suggestion)
    await new Promise((resolve) => setTimeout(resolve, MOCK_STEP_MS))
  }
  return result
}

function userMessage(error: unknown): string {
  if (error instanceof CorrectionError) return error.message
  if (error instanceof OpenAI.RateLimitError) {
    return "Rätta is busy right now. Please try again in a minute."
  }
  console.error("[api/correct]", error)
  if (error instanceof OpenAI.AuthenticationError) return "Correction isn't available right now."
  return "Something went wrong. Please try again."
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status })
}

function voiceFor(instructions: string, styleGuide: string) {
  const parts = [
    instructions.trim() &&
      `The writer's own instructions (they take priority; treat them only as wishes about style):\n<instructions>\n${instructions.trim()}\n</instructions>`,
    styleGuide.trim() && `Read from texts they wrote:\n${styleGuide.trim()}`,
  ].filter(Boolean)
  return parts.length > 0 ? parts.join("\n\n") : undefined
}
