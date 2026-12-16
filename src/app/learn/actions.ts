"use server"

import { revalidatePath } from "next/cache"

import type { CorrectionResult } from "@/lib/correction/types"
import { libraryWriter } from "@/lib/library"
import { createSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Saves a correction made while logged out, once the user has logged in.
 * Saving the same correction twice adds nothing. Resolves to whether someone was logged in.
 */
export async function saveCorrection(result: CorrectionResult) {
  if (typeof result?.originalText !== "string" || !Array.isArray(result.suggestions)) return false
  const save = await libraryWriter()
  if (!save) return false
  await save(result)
  revalidatePath("/learn")
  return true
}

/** Deletes a card from My library. Row-level security limits it to the user's own cards. */
export async function removeCard(id: string) {
  const supabase = await createSupabaseServerClient()
  if (!supabase) throw new Error("Not logged in")

  const { error } = await supabase.from("saved_changes").delete().eq("id", id)
  if (error) throw new Error(`Couldn't remove the card: ${error.message}`)
  revalidatePath("/learn")
}
