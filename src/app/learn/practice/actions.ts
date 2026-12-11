"use server"

import { revalidatePath } from "next/cache"

import { createSupabaseServerClient } from "@/lib/supabase/server"

/** Moves a card to Done. Row-level security limits it to the user's own cards. */
export async function markMastered(id: string) {
  const supabase = await createSupabaseServerClient()
  if (!supabase) throw new Error("Not logged in")

  const { data, error } = await supabase
    .from("saved_changes")
    .update({ mastered_at: new Date().toISOString() })
    .eq("id", id)
    .is("mastered_at", null)
    .select("id")
  if (error) throw new Error(`Couldn't save progress: ${error.message}`)
  // Row-level security hides other people's cards and expired sessions see
  // nothing, so "no error" can still mean nothing was saved.
  if (data.length === 0) throw new Error("Couldn't save progress: card not found")
  // Without this, going back shows the library as it was before practice.
  revalidatePath("/learn")
}
