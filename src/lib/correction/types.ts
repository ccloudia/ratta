/** Longest text Rätta corrects in one go. */
export const MAX_TEXT_LENGTH = 5000

export const TONES = ["original", "like-me", "neutral", "warm", "professional"] as const

export type Tone = (typeof TONES)[number]

export const SUGGESTION_CATEGORIES = {
  preposition: "Preposition",
  "word-order": "Word order",
  gender: "En/ett word",
  agreement: "Word ending",
  "verb-form": "Verb form",
  spelling: "Spelling",
  "word-choice": "Word choice",
  idiom: "Idiom",
  /** Minor marks (a missing full stop): shown, not explained or learnt from (user's call, 2026-12-16). */
  punctuation: "Punctuation",
  /** Tone-driven rewording, not an error. */
  style: "Tone",
  /**
   * A slip of the keys in a word the writer clearly knows ("ohc" → "och").
   * Corrected and highlighted, but not explained, never on a card, in Practice
   * or a count. A slip that comes back (twice in a text, or slipped on before)
   * is a spelling mistake instead (user's call, 2026-12-16).
   */
  typo: "Typo",
} as const

export type SuggestionCategory = keyof typeof SUGGESTION_CATEGORIES

/** A typo: corrected in the text, but not a mistake to learn from. */
export const isTypo = (suggestion: { category: string }) => suggestion.category === "typo"

/** Typos and minor punctuation: highlighted for transparency, but no explanation, tip, card or Practice. */
export const isMechanical = (suggestion: { category: string }) =>
  suggestion.category === "typo" || suggestion.category === "punctuation"

export type Suggestion = {
  id: string
  category: SuggestionCategory
  /** Row label in the feedback list, e.g. "Preposition". */
  label: string
  /** Character range in the original text that this suggestion replaces. */
  start: number
  end: number
  original: string
  replacement: string
  /** Short form shown on the right of the feedback row, e.g. "sedan → i". */
  summary: string
  /** Why it changed, 1–2 sentences. */
  explanation: string
  example?: string
}

export type CorrectionResult = {
  originalText: string
  suggestions: Suggestion[]
  /** "Tip for next time": one takeaway for the whole text. */
  tip?: string
  /**
   * Set when the text as a whole isn't Swedish (another language, or
   * gibberish). There are no suggestions then.
   */
  notSwedish?: {
    /** In English, e.g. "English". Absent when it isn't a language. */
    language?: string
  }
}

/**
 * One line of the /api/correct response stream (newline-delimited JSON).
 * Suggestions arrive one by one as the model finishes them; `done` carries
 * the complete result, which replaces what was streamed. A stream ends with
 * exactly one `done` or `error`.
 */
export type CorrectionEvent =
  | { type: "suggestion"; suggestion: Suggestion }
  | { type: "done"; result: CorrectionResult }
  | { type: "error"; error: string }
