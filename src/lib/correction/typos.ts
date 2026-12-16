import { SUGGESTION_CATEGORIES, isTypo, type Suggestion } from "./types"

/*
 * Typos are highlighted but teach nothing, until they come back: then
 * they're spelling mistakes, with a row, a card and a place in Practice
 * (user's call, 2026-12-16).
 */

/** A word as compared for slips: lower case, letters only. */
export function word(text: string) {
  return text.toLocaleLowerCase("sv").replace(/[^\p{L}\p{N}]/gu, "")
}

/** A typo in a word the user has slipped on before (`slippedBefore` holds `word`s) is a spelling mistake. */
export function recurring(s: Suggestion, slippedBefore: Set<string>): Suggestion {
  return isTypo(s) && slippedBefore.has(word(s.replacement)) ? asSpelling(s) : s
}

/** The same slip twice in one text is a pattern, not an accident: every one of them becomes spelling. */
export function typosThatRepeat(suggestions: Suggestion[]): Suggestion[] {
  const counts = new Map<string, number>()
  for (const s of suggestions.filter(isTypo)) counts.set(word(s.replacement), (counts.get(word(s.replacement)) ?? 0) + 1)
  return suggestions.map((s) => (isTypo(s) && (counts.get(word(s.replacement)) ?? 0) > 1 ? asSpelling(s) : s))
}

function asSpelling(s: Suggestion): Suggestion {
  return { ...s, category: "spelling", label: SUGGESTION_CATEGORIES.spelling }
}
