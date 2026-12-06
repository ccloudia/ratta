import type { Tone } from "@/lib/correction/types"

import type { ChatReply } from "./types"

/*
 * Fallback for the chat box when there's no OpenAI key. Simple rules tell
 * apart the two things the chat does for now:
 *
 *   - a tone request   "make it warmer", "more professional please"
 *   - a new text       a Swedish sentence or more, not a question
 *
 * Anything else gets a reply saying what the chat can do.
 */

const TONE_WORDS: { tone: Tone; pattern: RegExp; reply: string }[] = [
  { tone: "warm", pattern: /\b(warm(er)?|friendl(y|ier)|varm(are)?|vänlig(are)?)\b/i, reply: "Making it warmer…" },
  {
    tone: "professional",
    pattern: /\b(professional|formal|formell(are)?|professionell(are)?)\b/i,
    reply: "Making it more professional…",
  },
  { tone: "neutral", pattern: /\b(neutral)\b/i, reply: "Making it neutral…" },
  { tone: "like-me", pattern: /\blike me\b/i, reply: "Matching your own style…" },
  {
    tone: "original",
    pattern: /\b(original|my (own )?tone|as i wrote)\b/i,
    reply: "Back to your original tone…",
  },
]

const SWEDISH_WORDS = new Set(
  "jag du han hon vi ni de det den och att är en ett som på med har inte för till av om var men så kan ska vill mitt min mina också när".split(
    " "
  )
)

function words(message: string) {
  return message.toLowerCase().match(/\p{L}+/gu) ?? []
}

function looksLikeNewText(message: string) {
  if (message.trim().endsWith("?")) return false
  const list = words(message)
  if (list.length < 6) return false
  const swedish = list.filter((word) => SWEDISH_WORDS.has(word)).length
  return swedish >= 2 || /[åäö]/i.test(message)
}

function findTone(message: string) {
  // Only short instructions: a long text that happens to contain "varm" is a new text.
  if (words(message).length > 12) return null
  return TONE_WORDS.find(({ pattern }) => pattern.test(message)) ?? null
}

export function mockChat(message: string): ChatReply {
  const tone = findTone(message)
  if (tone) return { reply: tone.reply, action: { kind: "tone", tone: tone.tone } }

  if (looksLikeNewText(message)) {
    return { reply: "Checking your new text…", action: { kind: "new-text", text: message } }
  }

  return {
    reply: "For now I can check a new text or change the tone. Paste a text, or try “make it warmer”.",
    action: { kind: "none" },
  }
}
