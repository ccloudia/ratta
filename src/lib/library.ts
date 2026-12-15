import "server-only"

import type { CorrectionResult, Suggestion } from "@/lib/correction/types"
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
 * Tone rewordings ("style") aren't mistakes, so they aren't saved. Saving
 * the same change twice (the same text corrected again, even after small
 * edits to the sentence) adds nothing.
 */
export async function libraryWriter() {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return null

  return async (result: CorrectionResult) => {
    const rows = result.suggestions
      .filter((s) => s.category !== "style")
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

/**
 * "Keep mine": takes the change out of the library, so it doesn't come up in
 * Practice. Finds it the way libraryWriter skips duplicates: the exact card,
 * or else the same change in an edited version of the sentence.
 */
export async function removeKept(originalText: string, s: Suggestion) {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return

  const { sentence, offset } = sentenceAround(originalText, s.start, s.end)
  const { data: saved, error } = await supabase
    .from("saved_changes")
    .select("id, sentence, change_start")
    .eq("original", s.original)
    .eq("replacement", s.replacement)
    .is("mastered_at", null)
  if (error) throw new Error(`Couldn't find the card: ${error.message}`)

  const same = saved.filter((row) => sameSentence(row.sentence, sentence))
  const exact = same.filter((row) => row.sentence === sentence && row.change_start === s.start - offset)
  const ids = (exact.length > 0 ? exact : same).map((row) => row.id)
  if (ids.length === 0) return
  const { error: failed } = await supabase.from("saved_changes").delete().in("id", ids)
  if (failed) throw new Error(`Couldn't remove the card: ${failed.message}`)
}

/** The logged-in user's cards, newest first, or null when logged out. */
export async function getLibrary(): Promise<LibraryCard[] | null> {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return null

  const { data, error } = await supabase
    .from("saved_changes")
    .select("id, sentence, change_start, original, replacement, category, explanation, example, mastered_at, created_at")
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
  const letters = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")
  const [x, y] = [letters(a), letters(b)]
  return x.includes(y) || y.includes(x)
}
