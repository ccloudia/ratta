/** Practice: what counts as a right answer for a saved change. */

/** The user's original mistake: a wavy burgundy pen line, so it doesn't read as a link (library and practice). */
export const MISTAKE = "text-brand underline decoration-brand decoration-wavy decoration-1 underline-offset-[3px]"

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

/**
 * The right sentence around one card's change, with every other saved change
 * to that sentence made too, so a card never shows a half-corrected sentence.
 */
export function fixedAround(card: Change, all: Change[]) {
  const end = card.changeStart + card.original.length
  const others = all.filter(
    (other) => other.sentence === card.sentence && !(other.changeStart === card.changeStart && other.replacement === card.replacement)
  )
  return {
    before: applyChanges(card.sentence.slice(0, card.changeStart), others.filter((other) => other.changeStart + other.original.length <= card.changeStart)),
    after: applyChanges(
      card.sentence.slice(end),
      others.filter((other) => other.changeStart >= end).map((other) => ({ ...other, changeStart: other.changeStart - end }))
    ),
  }
}

/** Case, spacing, commas, quote marks and the final . ! ? don't matter. */
function normalise(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[,"“”„«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "")
    .trim()
}

export function isRightAnswer(answer: string, answers: string[]) {
  const given = normalise(answer)
  return answers.some((right) => normalise(right) === given)
}
