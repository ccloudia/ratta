import type { CorrectionResult, Suggestion, Tone } from "@/lib/correction/types"

/*
 * Placeholder for the follow-up chat until a real model call exists.
 * The chat box takes three kinds of message (per the Figma "Chat composer"
 * note), told apart with simple rules:
 *
 *   - a tone request   "make it warmer", "more professional please"
 *   - a new text       a Swedish sentence or more, not a question
 *   - a question       anything else, answered from the corrections on screen
 */

export type ChatIntent =
  | { kind: "tone"; tone: Tone; reply: string }
  | { kind: "new-text"; reply: string }
  | { kind: "answer"; reply: string }

const TONE_WORDS: { tone: Tone; pattern: RegExp; reply: string }[] = [
  { tone: "warm", pattern: /\b(warm(er)?|friendl(y|ier)|varm(are)?|vänlig(are)?)\b/i, reply: "Making it warmer…" },
  {
    tone: "professional",
    pattern: /\b(professional|formal|formell(are)?|professionell(are)?)\b/i,
    reply: "Making it more professional…",
  },
  { tone: "neutral", pattern: /\b(neutral)\b/i, reply: "Making it neutral…" },
  { tone: "like-me", pattern: /\blike me\b/i, reply: "" },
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

function findSuggestion(message: string, suggestions: Suggestion[], activeId: string | null) {
  const lower = message.toLowerCase()
  return (
    suggestions.find(
      (s) =>
        lower.includes(s.label.toLowerCase()) ||
        lower.includes(s.original.toLowerCase()) ||
        lower.includes(s.replacement.toLowerCase())
    ) ?? suggestions.find((s) => s.id === activeId)
  )
}

function explain(s: Suggestion) {
  const example = s.example ? ` For example: ${s.example}` : ""
  return `${s.label}: “${s.original}” → “${s.replacement}”. ${s.explanation}${example}`
}

export function interpretMessage(
  message: string,
  result: CorrectionResult,
  { activeId, isLoggedIn }: { activeId: string | null; isLoggedIn: boolean }
): ChatIntent {
  const tone = findTone(message)
  if (tone) {
    if (tone.tone === "like-me" && !isLoggedIn) {
      return { kind: "answer", reply: "“Like me” learns from your past texts, so it needs a profile. Log in to use it." }
    }
    return { kind: "tone", tone: tone.tone, reply: tone.reply || "Matching your own style…" }
  }

  if (looksLikeNewText(message)) return { kind: "new-text", reply: "Checking your new text…" }

  const suggestion = findSuggestion(message, result.suggestions, activeId)
  if (suggestion) return { kind: "answer", reply: explain(suggestion) }

  if (result.suggestions.length === 0) {
    return {
      kind: "answer",
      reply: "There’s nothing to correct in this text. Paste another one here, or ask for a different tone.",
    }
  }
  const first = result.suggestions[0].label.toLowerCase()
  return {
    kind: "answer",
    reply: `I can explain any of the corrections. Name one, like “Why the ${first} change?”, or open it in the Feedback list.`,
  }
}
