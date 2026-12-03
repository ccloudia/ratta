import type { Suggestion } from "./types"

export type TextSegment =
  | { kind: "text"; text: string }
  | { kind: "change"; suggestion: Suggestion }

/** Splits the original text into plain runs and suggestion spans. */
export function toSegments(text: string, suggestions: Suggestion[]): TextSegment[] {
  const sorted = [...suggestions].sort((a, b) => a.start - b.start)
  const segments: TextSegment[] = []
  let cursor = 0
  for (const suggestion of sorted) {
    if (suggestion.start < cursor) continue // overlapping: skip
    if (suggestion.start > cursor) {
      segments.push({ kind: "text", text: text.slice(cursor, suggestion.start) })
    }
    segments.push({ kind: "change", suggestion })
    cursor = suggestion.end
  }
  if (cursor < text.length) segments.push({ kind: "text", text: text.slice(cursor) })
  return segments
}

/**
 * The copy-ready text: every suggestion applied unless the user chose
 * "Keep mine", in which case their original words stay.
 */
export function applySuggestions(text: string, suggestions: Suggestion[]): string {
  return toSegments(text, suggestions)
    .map((segment) =>
      segment.kind === "text"
        ? segment.text
        : segment.suggestion.status === "kept"
          ? segment.suggestion.original
          : segment.suggestion.replacement
    )
    .join("")
}
