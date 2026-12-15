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

/** The copy-ready text: every suggestion applied. */
export function applySuggestions(text: string, suggestions: Suggestion[]): string {
  return toSegments(text, suggestions)
    .map((segment) => (segment.kind === "text" ? segment.text : segment.suggestion.replacement))
    .join("")
}

/** A changed word in the text being edited, for the editor's marks. `written`: the user's own word ("Original"). */
export type TextMark = { start: number; end: number; written: boolean }

/** Where each change sits in the copy-ready text (applySuggestions), or in the text as written. */
export function marksIn(text: string, suggestions: Suggestion[], written = false): TextMark[] {
  const marks: TextMark[] = []
  let at = 0
  for (const segment of toSegments(text, suggestions)) {
    const shown = segment.kind === "text" ? segment.text : written ? segment.suggestion.original : segment.suggestion.replacement
    if (segment.kind === "change") marks.push({ start: at, end: at + shown.length, written })
    at += shown.length
  }
  return marks
}

/** Moves the marks along with one edit; a word the edit touched loses its mark. */
export function moveMarks(marks: TextMark[], before: string, after: string): TextMark[] {
  const shortest = Math.min(before.length, after.length)
  let head = 0
  while (head < shortest && before[head] === after[head]) head++
  let tail = 0
  while (tail < shortest - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++
  const shift = after.length - before.length
  const isLetter = (text: string, index: number) => /[\p{L}\p{N}]/u.test(text[index] ?? "")
  return marks.flatMap((mark) => {
    const by = mark.end <= head ? 0 : mark.start >= before.length - tail ? shift : null
    if (by === null) return []
    const moved = { ...mark, start: mark.start + by, end: mark.end + by }
    // Letters typed right against it make it another word.
    const same = isLetter(before, mark.start - 1) === isLetter(after, moved.start - 1) && isLetter(before, mark.end) === isLetter(after, moved.end)
    return same ? [moved] : []
  })
}
