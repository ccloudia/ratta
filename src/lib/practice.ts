/** Practice: what counts as a right answer for a saved change. */

type Change = { sentence: string; changeStart: number; original: string; replacement: string }

/** The sentence with the given changes made (overlapping ones skipped). */
export function applyChanges(sentence: string, changes: Change[]) {
  let text = sentence
  let limit = Infinity
  for (const change of [...changes].sort((a, b) => b.changeStart - a.changeStart)) {
    const end = change.changeStart + change.original.length
    if (end > limit) continue
    text = text.slice(0, change.changeStart) + change.replacement + text.slice(end)
    limit = change.changeStart
  }
  return text
}

/**
 * Right answers for one card: its sentence with this change made, or with
 * every saved change to that sentence made (the learner fixed the rest too),
 * or just the corrected words (what phones ask for).
 */
export function answersFor(card: Change, all: Change[]) {
  const sameSentence = all.filter((other) => other.sentence === card.sentence)
  return [...new Set([applyChanges(card.sentence, [card]), applyChanges(card.sentence, sameSentence), card.replacement])]
}

/** Case, spacing and the final . ! ? don't matter. */
function normalise(text: string) {
  return text.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "").trim()
}

export function isRightAnswer(answer: string, answers: string[]) {
  const given = normalise(answer)
  return answers.some((right) => normalise(right) === given)
}
