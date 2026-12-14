"use server"

import { revalidatePath } from "next/cache"

import { getCurrentUser } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import {
  analyseVoice,
  MAX_DESCRIPTION_LENGTH,
  MAX_SUMMARY_LENGTH,
  MAX_TEXT_LENGTH,
  MAX_TEXTS,
  type VoiceText,
} from "@/lib/voice"

/** Analyses the texts and instructions and saves them with the result. Returns an error to show, or null. */
export async function saveVoice(texts: VoiceText[], description: string): Promise<string | null> {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return "Log in to save your voice."

  if (texts.length > MAX_TEXTS) return `You can add up to ${MAX_TEXTS} texts.`
  if (texts.some((t) => t.text.length > MAX_TEXT_LENGTH)) return "One of the texts is too long."
  if (description.length > MAX_DESCRIPTION_LENGTH) return "Your instructions are too long."
  if (texts.length === 0 && !description.trim()) return "Add a text or say how you’d like to sound first."

  let analysis
  try {
    analysis = await analyseVoice(texts, description)
  } catch (error) {
    console.error("[personalize] analyse failed", error)
    return "Something went wrong. Please try again."
  }

  const { error } = await supabase.from("voice_profiles").upsert({
    texts,
    description,
    summary: analysis.summary,
    habits: analysis.habits,
    style_guide: analysis.styleGuide,
    updated_at: new Date().toISOString(),
  })
  if (error) {
    console.error("[personalize] save failed", error.message)
    return "Couldn't save your voice. Please try again."
  }
  revalidatePath("/personalize")
  return null
}

/** The "Use as Like me" switch. */
export async function setLikeMeDefault(on: boolean) {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) throw new Error("Not logged in")
  const { error } = await supabase.from("voice_profiles").update({ like_me_default: on }).eq("user_id", user.id)
  if (error) throw new Error(`Couldn't save: ${error.message}`)
  revalidatePath("/personalize")
}

/** Edit on the profile: the user's own wording for the one-line summary. Returns an error to show, or null. */
export async function saveSummary(summary: string): Promise<string | null> {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return "Log in to save your voice."
  const text = summary.replace(/\s+/g, " ").trim()
  if (!text) return "Write a line about your voice first."
  if (text.length > MAX_SUMMARY_LENGTH) return "Keep it to one short line."
  const { error } = await supabase.from("voice_profiles").update({ summary: text }).eq("user_id", user.id)
  if (error) {
    console.error("[personalize] summary failed", error.message)
    return "Couldn't save. Please try again."
  }
  revalidatePath("/personalize")
  return null
}

/** "Delete anytime": removes the texts, the description and the profile. */
export async function deleteVoice() {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) throw new Error("Not logged in")
  const { error } = await supabase.from("voice_profiles").delete().eq("user_id", user.id)
  if (error) throw new Error(`Couldn't delete: ${error.message}`)
  revalidatePath("/personalize")
}
