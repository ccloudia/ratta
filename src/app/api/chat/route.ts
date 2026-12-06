import OpenAI from "openai"

import { mockChat } from "@/lib/chat/mock-chat"
import { ChatError, openaiChat } from "@/lib/chat/openai-chat"
import { MAX_TEXT_LENGTH, TONES, type Tone } from "@/lib/correction/types"
import { openaiKey } from "@/lib/openai/client"

export const maxDuration = 30

// A new text plus a short request around it ("check this one: …").
const MAX_MESSAGE_LENGTH = MAX_TEXT_LENGTH + 500

/**
 * POST /api/chat  { message: string, tone: Tone }
 *
 * The chat box on the results screen. Works out whether the message is a new
 * text to correct or a tone change and answers with a `ChatReply`: a short
 * reply plus the action for the page to carry out. The correction itself
 * still runs through /api/correct. Errors are `{ error }` with a status.
 *
 * Uses OpenAI when OPENAI_API_KEY is set, and simple rules otherwise or when
 * RATTA_MOCK=1. The `x-ratta-chat` response header says which one ran.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return fail("Invalid request.", 400)
  }

  const { message, tone } = (body ?? {}) as { message?: unknown; tone?: unknown }
  if (typeof message !== "string" || !message.trim()) return fail("Write a message first.", 400)
  if (message.length > MAX_MESSAGE_LENGTH) {
    return fail(`Texts can be up to ${MAX_TEXT_LENGTH.toLocaleString("en")} characters.`, 413)
  }
  if (typeof tone !== "string" || !TONES.includes(tone as Tone)) return fail("Unknown tone.", 400)

  // Same normalisation as /api/correct, so an extracted text matches what
  // the user pasted.
  const input = message.normalize("NFC").trim()
  const apiKey = openaiKey()
  const headers = { "Cache-Control": "no-store", "x-ratta-chat": apiKey ? "openai" : "mock" }

  try {
    const reply = apiKey
      ? await openaiChat(input, tone as Tone, apiKey, { signal: request.signal })
      : mockChat(input)
    return Response.json(reply, { headers })
  } catch (error) {
    if (request.signal.aborted) return fail("Cancelled.", 499)
    return fail(...userMessage(error))
  }
}

function userMessage(error: unknown): [string, number] {
  if (error instanceof ChatError) return [error.message, 422]
  if (error instanceof OpenAI.RateLimitError) {
    return ["Rätta is busy right now. Please try again in a minute.", 429]
  }
  console.error("[api/chat]", error)
  if (error instanceof OpenAI.AuthenticationError)
    return ["The chat isn't available right now.", 503]
  return ["Something went wrong. Please try again.", 500]
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status })
}
