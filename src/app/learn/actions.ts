"use server"

import { revalidatePath } from "next/cache"

import { createSupabaseServerClient } from "@/lib/supabase/server"

/** Deletes a card from My library. Row-level security limits it to the user's own cards. */
export async function removeCard(id: string) {
  const supabase = await createSupabaseServerClient()
  if (!supabase) throw new Error("Not logged in")

  const { error } = await supabase.from("saved_changes").delete().eq("id", id)
  if (error) throw new Error(`Couldn't remove the card: ${error.message}`)
  revalidatePath("/learn")
}

/** Moves a Done card back to To practise. */
export async function practiseAgain(id: string) {
  const supabase = await createSupabaseServerClient()
  if (!supabase) throw new Error("Not logged in")

  const { error } = await supabase.from("saved_changes").update({ mastered_at: null }).eq("id", id)
  if (error) throw new Error(`Couldn't move the card: ${error.message}`)
  revalidatePath("/learn")
}
