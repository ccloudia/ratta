/**
 * Turns phrases the model quoted back into character offsets.
 *
 * The model is good at quoting the words it wants to change and bad at
 * counting characters, so it returns `original` and the server finds it.
 * A short word like "min" often appears more than once, so the model also
 * quotes `context`: the phrase with a few neighbouring words ("min nya
 * projekt"). The context is found first, then the phrase inside it. Without
 * a usable context, the phrase itself is searched for.
 *
 * Suggestions come in reading order, so each search starts where the
 * previous match ended. If nothing matches after that (the model listed one
 * out of order), the first free match anywhere is used.
 *
 * Dropped: empty or no-op suggestions, phrases that aren't in the text, and
 * anything that would overlap a span already taken.
 */

export type Located<T> = T & { start: number; end: number }

type Span = { start: number; end: number }

const overlaps = (a: Span, taken: Span[]) =>
  taken.some((b) => a.start < b.end && b.start < a.end)

type Item = { original: string; replacement: string; context?: string }

/**
 * Places suggestions one at a time, as they stream in. `add` returns the
 * placed suggestion, or null if it was dropped. `all` returns everything
 * placed so far, in text order.
 */
export function createLocator<T extends Item>(text: string) {
  const taken: Located<T>[] = []
  let cursor = 0

  return {
    add(item: T): Located<T> | null {
      const { original } = item
      if (!original || original === item.replacement) return null

      const span =
        findInContext(text, item, cursor, taken) ??
        findInContext(text, item, 0, taken) ??
        findFree(text, original, cursor, taken) ??
        findFree(text, original, 0, taken)
      if (!span) return null

      const located = { ...item, ...span }
      taken.push(located)
      cursor = span.end
      return located
    },
    all: (): Located<T>[] => [...taken].sort((a, b) => a.start - b.start),
  }
}

export function locateSuggestions<T extends Item>(text: string, items: T[]): Located<T>[] {
  const locator = createLocator<T>(text)
  for (const item of items) locator.add(item)
  return locator.all()
}

function findInContext(
  text: string,
  { original, context }: { original: string; context?: string },
  from: number,
  taken: Span[]
): Span | null {
  const offset = context ? context.indexOf(original) : -1
  if (!context || offset === -1) return null
  for (let i = text.indexOf(context, from); i !== -1; i = text.indexOf(context, i + 1)) {
    const span = { start: i + offset, end: i + offset + original.length }
    if (!overlaps(span, taken)) return span
  }
  return null
}

function findFree(text: string, phrase: string, from: number, taken: Span[]): Span | null {
  for (let i = text.indexOf(phrase, from); i !== -1; i = text.indexOf(phrase, i + 1)) {
    const span = { start: i, end: i + phrase.length }
    if (!overlaps(span, taken)) return span
  }
  return null
}
