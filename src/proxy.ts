import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

/**
 * Keeps the Supabase login fresh. Session tokens expire after about an hour;
 * this refreshes them before the page renders and writes the new cookies
 * onto the response. It doesn't block any page: access checks happen next to
 * the data (src/lib/auth.ts), as the Next.js auth guide recommends.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return response

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        // Cache headers from Supabase, so a response carrying a fresh
        // session is never cached and served to someone else.
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value))
      },
    },
  })

  // Must run straight after creating the client: it's what triggers the refresh.
  await supabase.auth.getClaims()

  return response
}

export const config = {
  // Everything except static files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|art/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
