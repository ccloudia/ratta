import type { EmailOtpType } from "@supabase/supabase-js"
import { NextResponse, type NextRequest } from "next/server"

import { createSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Where the "confirm your email" link lands. Handles both link styles:
 * Supabase's default email template sends `?code=…`; a custom template can
 * send `?token_hash=…&type=email`. Either way the person ends up logged in
 * on the home page, or back on /login with a message if the link failed.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get("code")
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type") as EmailOtpType | null
  // Password reset links carry ?next=/login/new-password. Only paths on this site.
  const next = searchParams.get("next")
  const home = next && URL.canParse(next, request.url) && new URL(next, request.url).origin === request.nextUrl.origin ? next : "/"

  const supabase = await createSupabaseServerClient()
  if (supabase) {
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) return NextResponse.redirect(new URL(home, request.url))
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      if (!error) return NextResponse.redirect(new URL(home, request.url))
    }
  }

  return NextResponse.redirect(new URL(next ? "/login?reset=failed" : "/login?confirm=failed", request.url))
}
