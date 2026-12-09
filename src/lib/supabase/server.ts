import "server-only"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

/**
 * Supabase handles accounts: email + password sign-up and login. It stores
 * only a hash of each password, never the password itself.
 *
 * The two values come from the Supabase dashboard (Project Settings → API)
 * and live in `.env.local`. The publishable key is safe to expose; the
 * secret key is never needed here.
 */
export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
}

/** A Supabase client tied to this request's cookies, or null until the keys are set. */
export async function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) return null
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // Server Components can't set cookies. That's fine: the proxy
            // (src/proxy.ts) refreshes the session on every request.
          }
        },
      },
    }
  )
}
