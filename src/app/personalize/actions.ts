"use server"

import { revalidatePath } from "next/cache"

import { getCurrentUser } from "@/lib/auth"
import { openaiKey } from "@/lib/openai/client"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { countUse } from "@/lib/usage"
import {
  analyseVoice,
  getVoiceProfile,
  MAX_DESCRIPTION_LENGTH,
  MAX_TEXT_LENGTH,
  MAX_TEXTS,
  type VoiceText,
} from "@/lib/voice"

/**
 * Saves the texts and instructions. The texts are read once for a style guide
 * (again only when they change); the instructions are kept as written. Saving
 * with neither clears the voice. Returns an error to show, or null.
 */
export async function saveVoice(texts: VoiceText[], description: string): Promise<string | null> {
  const user = await getCurrentUser()
  const supabase = await createSupabaseServerClient()
  if (!user || !supabase) return "Log in to save your voice."

  if (texts.length > MAX_TEXTS) return `You can add up to ${MAX_TEXTS} texts.`
  if (texts.some((t) => t.text.length > MAX_TEXT_LENGTH)) return "One of the texts is too long."
  if (description.length > MAX_DESCRIPTION_LENGTH) return "Your instructions are too long."

  if (texts.length === 0 && !description.trim()) {
    const { error } = await supabase.from("voice_profiles").delete().eq("user_id", user.id)
    if (error) {
      console.error("[personalize] clear failed", error.message)
      return "Couldn't save your voice. Please try again."
    }
    revalidatePath("/personalize")
    return null
  }

  const saved = await getVoiceProfile().catch(() => null)
  let styleGuide = ""
  if (saved && JSON.stringify(saved.texts) === JSON.stringify(texts)) styleGuide = saved.styleGuide
  else if (texts.length > 0) {
    const limitReached = openaiKey() ? await countUse("voice") : null
    if (limitReached) return limitReached
    try {
      styleGuide = (await analyseVoice(texts)).styleGuide
    } catch (error) {
      console.error("[personalize] analyse failed", error)
      return "Something went wrong. Please try again."
    }
  }

  const { error } = await supabase.from("voice_profiles").upsert({
    texts,
    description,
    // No generated profile any more; the columns stay for older rows.
    summary: "",
    habits: [],
    style_guide: styleGuide,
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
