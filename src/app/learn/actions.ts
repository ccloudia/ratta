"use server"

import { revalidatePath } from "next/cache"

import type { Suggestion } from "@/lib/correction/types"
import { libraryWriter, removeKept } from "@/lib/library"
import { createSupabaseServerClient } from "@/lib/supabase/server"

/** Deletes a card from My library. Row-level security limits it to the user's own cards. */
export async function removeCard(id: string) {
  const supabase = await createSupabaseServerClient()
  if (!supabase) throw new Error("Not logged in")

  const { error } = await supabase.from("saved_changes").delete().eq("id", id)
  if (error) throw new Error(`Couldn't remove the card: ${error.message}`)
  revalidatePath("/learn")
}

/** "Keep mine" on the results takes the change out of the library; Undo saves it again. Does nothing when logged out. */
export async function setKept(originalText: string, suggestion: Suggestion, kept: boolean) {
  if (kept) return removeKept(originalText, suggestion)
  const save = await libraryWriter()
  await save?.({ originalText, suggestions: [suggestion] })
}
