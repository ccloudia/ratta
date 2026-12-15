import "server-only"

import { createHmac } from "node:crypto"
import { createClient } from "@supabase/supabase-js"
import { headers } from "next/headers"

import { getCurrentUser } from "@/lib/auth"

/** Uses per day (user's call, 2026-12-15). A day starts at midnight in Sweden. */
const LIMITS = {
  /** Every check of a text: a new one, an edited one, or a new tone. */
  correct: { loggedOut: 10, loggedIn: 50 },
  /** Personalize: each save that reads the writing samples. */
  voice: { loggedOut: 0, loggedIn: 10 },
}
/** Everyone together: the safety net for the OpenAI bill. */
const TOTAL_LIMIT = 500

/**
 * Counts one use of OpenAI. Returns a message to show when today's limit is
 * reached, or null when it's fine to go on. Logged-out people are counted by
 * internet connection, stored scrambled (never the address itself).
 */
export async function countUse(kind: keyof typeof LIMITS): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secret = process.env.SUPABASE_SECRET_KEY
  if (!url || !secret) {
    console.error("[usage] SUPABASE_SECRET_KEY is missing: no daily limit")
    // Online, no limit would mean an open bill; on your own computer it's fine.
    return process.env.NODE_ENV === "production" ? "Correction isn’t available right now." : null
  }

  const user = await getCurrentUser()
  const who = user ? `user:${user.id}` : `ip:${createHmac("sha256", secret).update(await connectionAddress()).digest("hex")}`
  const limit = LIMITS[kind][user ? "loggedIn" : "loggedOut"]

  const { data, error } = await createClient(url, secret, { auth: { persistSession: false } }).rpc("count_use", {
    p_key: `${kind}:${who}`,
    p_limit: limit,
    p_total_limit: TOTAL_LIMIT,
  })
  // A hiccup in the counting shouldn't stop people; OpenAI's own monthly limit still holds.
  if (error) console.error("[usage] count failed", error.message)

  if (data === "total") return "Rätta has reached today’s limit for everyone. Come back tomorrow."
  if (data !== "own") return null
  if (kind === "voice") return "You’ve saved new samples many times today. Come back tomorrow."
  return user
    ? "You’ve used today’s corrections. Come back tomorrow."
    : "You’ve used today’s corrections. Log in for more, or come back tomorrow."
}

/** The caller's address, as Vercel reports it. IPv6: the first half, which stays the same for one connection. */
async function connectionAddress() {
  const h = await headers()
  const address = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"
  return address.includes(":") && !address.includes(".") ? address.split(":").slice(0, 4).join(":") : address
}
