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
  punctuation: "Punctuation",
  /** Tone-driven rewording, not an error. */
  style: "Tone",
} as const

export type SuggestionCategory = keyof typeof SUGGESTION_CATEGORIES

/** Every suggestion is applied unless the user chose "Keep mine". */
export type SuggestionStatus = "applied" | "kept"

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
  status: SuggestionStatus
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
