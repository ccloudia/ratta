import { recurring, typosThatRepeat, word } from "./typos"
import { SUGGESTION_CATEGORIES } from "./types"
import type { CorrectionResult, Suggestion, SuggestionCategory, Tone } from "./types"

/*
 * Fallback corrector, used by /api/correct when OPENAI_API_KEY isn't set
 * (local dev without a key). It catches a few common learner mistakes with
 * patterns, enough to drive the UI. It never flags text as not Swedish. Try:
 *
 *   Hej! Jag har bott i Sverige sedan tre år och jobbar som designer. Igår
 *   jag gick till ett möte med min chef och vi pratade om min nya projekt.
 *   Jag tycker att det var mycket rolig, och jag ser fram emot att börja!
 *
 * `tone` is accepted but ignored for now.
 */

type Match = Omit<Suggestion, "id" | "category" | "label" | "explanation" | "example">

type Rule = {
  category: SuggestionCategory
  label: string
  explanation: string
  example?: string
  tip: string
  find: (text: string) => Match[]
}

const COUNT = "(?:\\d+|en|ett|två|tre|fyra|fem|sex|sju|åtta|nio|tio|många|flera|några)"
const PERIOD = "(?:år|månader|veckor|dagar|timmar)"
// Not "sedan"/"då": they also open subordinate clauses, where subject-verb is correct.
const TIME_ADVERBS = "Igår|I går|Idag|I dag|Nu|Imorgon|I morgon|Ofta|Ibland"
const SUBJECTS = "jag|du|han|hon|vi|ni|de|man|det"
const ETT_NOUNS = "projekt|hus|jobb|barn|land|kontor|möte|företag|rum|språk|liv|år"
const ADJECTIVES = "rolig|trevlig|svår|viktig|tråkig|konstig|underbar|härlig|jobbig"
/** Mistyped → right. */
const SLIPS: Record<string, string> = { ohc: "och", jga: "jag", ocks: "också", mde: "med", inet: "inte" }

const rules: Rule[] = [
  {
    category: "preposition",
    label: "Preposition",
    explanation:
      "For a stretch of time that is still going on, Swedish uses “i”. “Sedan” goes with a starting point, like sedan 2021.",
    example: "Jag har bott här i tre år.",
    tip: "Use “i” for how long (i tre år) and “sedan” for since when (sedan 2021).",
    find: (text) =>
      [...text.matchAll(new RegExp(`\\bsedan(?= ${COUNT} ${PERIOD}\\b)`, "giu"))].map((m) => ({
        start: m.index,
        end: m.index + m[0].length,
        original: m[0],
        replacement: m[0][0] === "S" ? "I" : "i",
        summary: `${m[0].toLowerCase()} → i`,
      })),
  },
  {
    category: "word-order",
    label: "Word order",
    explanation:
      "Swedish keeps the verb in second place. When a sentence starts with a time word like “igår”, the verb comes before the subject.",
    example: "Igår gick jag till jobbet.",
    tip: "When a sentence starts with “igår” or “nu”, the verb comes before the subject: Igår gick jag.",
    find: (text) =>
      [
        ...text.matchAll(
          new RegExp(`\\b(${TIME_ADVERBS}),? (${SUBJECTS}) (\\p{L}+)`, "gu")
        ),
      ].map((m) => {
        const [, adverb, subject, verb] = m
        const start = m.index + m[0].length - subject.length - 1 - verb.length
        return {
          start,
          end: m.index + m[0].length,
          original: `${subject} ${verb}`,
          replacement: `${verb} ${subject}`,
          summary: `${adverb} ${verb} ${subject}`,
        }
      }),
  },
  {
    category: "gender",
    label: SUGGESTION_CATEGORIES.gender,
    explanation:
      "This noun is an ett-word, so the possessive takes the ett-form: mitt, ditt, sitt.",
    example: "Det är mitt projekt.",
    tip: "Learn nouns together with en or ett. The possessive follows: min bil, mitt hus.",
    find: (text) =>
      [
        ...text.matchAll(
          new RegExp(`\\b(min|din|sin) (?:(\\p{L}+) )?(${ETT_NOUNS})\\b`, "giu")
        ),
      ].map((m) => {
        const possessive = m[1]
        const replacement = possessive.slice(0, -1) + "tt"
        return {
          start: m.index,
          end: m.index + possessive.length,
          original: possessive,
          replacement,
          summary: `${replacement.toLowerCase()} ${m[3]}`,
        }
      }),
  },
  {
    category: "agreement",
    label: SUGGESTION_CATEGORIES.agreement,
    explanation:
      "After “det är” or “det var”, the adjective agrees with “det” and takes the neuter -t ending.",
    example: "Det var roligt.",
    tip: "After “det är / det var”, adjectives get a -t: det är viktigt.",
    find: (text) =>
      [
        ...text.matchAll(
          new RegExp(
            `\\bdet (?:är|var|blir|blev) (?:(?:mycket|väldigt|så|ganska|jätte) )?(${ADJECTIVES})\\b`,
            "giu"
          )
        ),
      ].map((m) => {
        const adjective = m[1]
        const start = m.index + m[0].length - adjective.length
        return {
          start,
          end: start + adjective.length,
          original: adjective,
          replacement: `${adjective}t`,
          summary: `${adjective}t`,
        }
      }),
  },
  {
    // A few slips of the keys, to drive typos: "Jga tycker ohc…".
    category: "typo",
    label: SUGGESTION_CATEGORIES.typo,
    explanation: "A letter is missing or out of place in this word.",
    tip: "",
    find: (text) =>
      [...text.matchAll(new RegExp(`\\b(${Object.keys(SLIPS).join("|")})\\b`, "giu"))].map((m) => {
        const right = SLIPS[m[0].toLowerCase()]
        const replacement = m[0][0] === m[0][0].toUpperCase() ? right[0].toUpperCase() + right.slice(1) : right
        return { start: m.index, end: m.index + m[0].length, original: m[0], replacement, summary: `${m[0]} → ${replacement}` }
      }),
  },
]

export async function mockCorrect(text: string, tone: Tone, slips: string[] = []): Promise<CorrectionResult> {
  void tone
  await new Promise((resolve) => setTimeout(resolve, 600))

  const found: { rule: Rule; match: Match }[] = rules.flatMap((rule) =>
    rule.find(text).map((match) => ({ rule, match }))
  )
  found.sort((a, b) => a.match.start - b.match.start)

  // Drop overlaps so every suggestion maps to its own span.
  const suggestions: Suggestion[] = []
  let cursor = 0
  for (const { rule, match } of found) {
    if (match.start < cursor) continue
    suggestions.push({
      ...match,
      id: `${rule.category}-${match.start}`,
      category: rule.category,
      label: rule.label,
      explanation: rule.explanation,
      example: rule.example,
    })
    cursor = match.end
  }

  // Slips that come back are spelling mistakes, as with OpenAI.
  const slippedBefore = new Set(slips.map(word))
  const checked = typosThatRepeat(suggestions.map((s) => recurring(s, slippedBefore)))

  // The tip covers the most instructive pattern: word order first, if present. Never a typo or punctuation.
  const tipRule =
    rules.find((r) => r.category === "word-order" && checked.some((s) => s.category === r.category)) ??
    rules.find((r) => r.category !== "typo" && r.category !== "punctuation" && checked.some((s) => s.category === r.category))

  return { originalText: text, suggestions: checked, tip: tipRule?.tip }
}
