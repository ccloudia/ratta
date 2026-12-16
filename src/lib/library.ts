import "server-only"

import type { CorrectionResult } from "@/lib/correction/types"
import { getCurrentUser } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

/** One card in My library: a change Rätta made, in the sentence it was made in. */
export type LibraryCard = {
  id: string
  /** The sentence as the user wrote it. */
  sentence: string
  /** Where `original` starts in `sentence`. */
  changeStart: number
  original: string
  replacement: string
  category: string
  explanation: string
  example: string | null
  masteredAt: string | null
  createdAt: string
}

/**
 * Returns a function that saves a finished correction to the user's library,
 * or null when nobody is logged in. Call it before the response starts
 * streaming, while the request's cookies are still at hand.
 *
 * Tone rewordings ("style") and minor punctuation aren't mistakes to learn
 * from, so they aren't saved. Typos are
 * saved but never shown (getLibrary leaves them out): they're only kept so a
 * slip that comes back can be told apart (getSlips). Saving the same change
 * twice (the same text corrected again, even after small edits to the
 * sentence) adds nothing.
 */
export async function libraryWriter() {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return null

  return async (result: CorrectionResult) => {
    const rows = result.suggestions
      .filter((s) => s.category !== "style" && s.category !== "punctuation")
      .map((s) => {
        const { sentence, offset } = sentenceAround(result.originalText, s.start, s.end)
        return {
          user_id: user.id,
          sentence,
          change_start: s.start - offset,
          original: s.original,
          replacement: s.replacement,
          category: s.category,
          explanation: s.explanation,
          example: s.example ?? null,
        }
      })
    if (rows.length === 0) return

    // Skip a change the user already has in the same sentence, even if the
    // sentence has since been edited ("Igårjag gick…" vs "Igår jag gick…").
    const { data: saved } = await supabase
      .from("saved_changes")
      .select("sentence, original, replacement")
      .in("replacement", rows.map((row) => row.replacement))
    const fresh = rows.filter(
      (row) => !saved?.some((old) => old.original === row.original && old.replacement === row.replacement && sameSentence(old.sentence, row.sentence))
    )
    if (fresh.length === 0) return

    const { error } = await supabase
      .from("saved_changes")
      .upsert(fresh, { onConflict: "user_id,sentence,change_start,replacement", ignoreDuplicates: true })
    // Saving is a bonus: a failure here must never break the correction.
    if (error) console.error("[library] save failed", error.message)
  }
}

/** The logged-in user's cards, newest first, or null when logged out. */
export async function getLibrary(): Promise<LibraryCard[] | null> {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return null

  const { data, error } = await supabase
    .from("saved_changes")
    .select("id, sentence, change_start, original, replacement, category, explanation, example, mastered_at, created_at")
    // Typos and punctuation aren't mistakes to learn from: no card, no Practice, no count.
    .not("category", "in", "(typo,punctuation)")
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Couldn't load your library: ${error.message}`)

  return data.map((row) => ({
    id: row.id,
    sentence: row.sentence,
    changeStart: row.change_start,
    original: row.original,
    replacement: row.replacement,
    category: row.category,
    explanation: row.explanation,
    example: row.example,
    masteredAt: row.mastered_at,
    createdAt: row.created_at,
  }))
}

/**
 * Words the logged-in user has mistyped before (as they should be spelt),
 * most recent first; empty when logged out. Mistyped again, they count as
 * spelling mistakes. Slips from sentences that are in `text` don't count:
 * correcting the same text again (a new tone) isn't slipping again.
 */
export async function getSlips(text: string): Promise<string[]> {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return []

  const { data, error } = await supabase
    .from("saved_changes")
    .select("sentence, replacement")
    .eq("category", "typo")
    .order("created_at", { ascending: false })
    .limit(200)
  if (error) return []
  const here = letters(text)
  const before = data.filter((row) => !here.includes(letters(row.sentence)))
  return [...new Set(before.map((row) => row.replacement.trim()).filter(Boolean))]
}

/**
 * The sentence containing text[start, end): from just after the previous
 * . ! ? or line break, up to and including the next . ! ? (or the line end).
 */
export function sentenceAround(text: string, start: number, end: number) {
  let from = start
  while (from > 0 && !/[.!?\n]/.test(text[from - 1])) from--
  while (from < start && /\s/.test(text[from])) from++

  let to = end
  while (to < text.length && !/[.!?\n]/.test(text[to])) to++
  if (to < text.length && text[to] !== "\n") to++
  while (to > end && /\s/.test(text[to - 1])) to--

  // A quote mark whose partner is in another sentence is noise on a card.
  const quotes = (from: number, to: number) => (text.slice(from, to).match(/["“”„«»]/g) ?? []).length
  if (from < start && /["“”„«»]/.test(text[from]) && quotes(from, to) % 2 === 1) from++
  if (to > end && /["“”„«»]/.test(text[to - 1]) && quotes(from, to) % 2 === 1) to--

  return { sentence: text.slice(from, to), offset: from }
}

/** One sentence is an edit of the other: same letters once spaces and punctuation go, one inside the other. */
function sameSentence(a: string, b: string) {
  const [x, y] = [letters(a), letters(b)]
  return x.includes(y) || y.includes(x)
}

/** Only the letters and digits, lower case: spacing and punctuation edits don't count. */
function letters(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")
}
