import "server-only"

import { connection } from "next/server"

import { createSupabaseServerClient } from "@/lib/supabase/server"

/** Only what the UI needs about the person who's logged in. */
export type CurrentUser = {
  id: string
  email: string
}

/**
 * The logged-in user, or null. This is the one place that reads the session
 * (the Data Access Layer in the Next.js auth guide). It reads cookies, so
 * call it from a component inside a <Suspense> boundary.
 *
 * getClaims() verifies the session token's signature rather than trusting
 * the cookie, so this is safe to use for access checks.
 *
 * It also checks the token's expiry against the current time, so we call
 * connection() first: with Cache Components, prerendering must stop before
 * any time-dependent code runs.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  await connection()
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims?.sub) return null

  return { id: data.claims.sub, email: typeof data.claims.email === "string" ? data.claims.email : "" }
}
