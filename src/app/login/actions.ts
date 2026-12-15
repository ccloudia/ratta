"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { createSupabaseServerClient } from "@/lib/supabase/server"

import { MIN_PASSWORD_LENGTH } from "./rules"

export type AuthFormState =
  | {
      error?: string
      /** Which field(s) the error is about; left out for errors that aren't about the input. */
      field?: "email" | "password" | "both"
      /** Shown instead of the form, e.g. "check your email". */
      notice?: string
      /** The notice is for a second reset link (Figma "Password reset / Link resent"). */
      resent?: boolean
      /** Sent back so the field keeps what was typed after an error. */
      email?: string
    }
  | undefined

const NOT_CONFIGURED = "Login isn’t set up yet: the Supabase keys are missing from .env.local."

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  return { email, password }
}

function validate(email: string, password: string, isSignUp: boolean): AuthFormState | null {
  if (!email) return { error: "Enter your email.", field: "email" }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "That doesn’t look like an email address.", field: "email" }
  if (!password) return { error: "Enter a password.", field: "password", email }
  if (isSignUp && password.length < MIN_PASSWORD_LENGTH)
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`, field: "password", email }
  return null
}

/** Supabase's messages, in Rätta's voice. Anything unknown gets a calm generic line. */
function friendlyError(code: string | undefined, message: string): AuthFormState {
  switch (code) {
    case "invalid_credentials":
      return { error: "That email and password don’t match.", field: "both" }
    case "email_not_confirmed":
      return { error: "Confirm your email first: the link is in your inbox." }
    case "user_already_exists":
    case "email_exists":
      return { error: "There’s already an account with this email. Log in instead.", field: "email" }
    case "email_address_invalid":
      return { error: "That email address can’t be used. Check it or try another.", field: "email" }
    case "weak_password":
      return { error: message || "Choose a stronger password.", field: "password" }
    case "over_request_rate_limit":
      return { error: "Too many tries. Wait a minute and try again." }
    // Supabase's built-in mailer sends only a few emails an hour.
    case "over_email_send_rate_limit":
      return { error: "We’ve sent too many emails in the last hour. Try again later." }
    default:
      return { error: "Something went wrong. Try again in a moment." }
  }
}

export async function logIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData)
  const invalid = validate(email, password, false)
  if (invalid) return { ...invalid, email }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: NOT_CONFIGURED, email }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { ...friendlyError(error.code, error.message), email }

  redirect("/")
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const { email, password } = readCredentials(formData)
  const invalid = validate(email, password, true)
  if (invalid) return { ...invalid, email }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: NOT_CONFIGURED, email }

  // The confirmation link brings people back to this site.
  const h = await headers()
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  })
  if (error) return { ...friendlyError(error.code, error.message), email }

  // With email confirmation off in Supabase, the account is ready right away.
  if (data.session) redirect("/")

  // Supabase gives the same answer whether or not the email already has an
  // account, so nobody can use this form to find out who's signed up.
  return {
    notice: `We’ve sent a link to ${email}. Open it to confirm your email, then you’re in.`,
    email,
  }
}

/** "Forgot your password?": emails a link that logs the person in on /login/new-password. */
export async function sendResetLink(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim()
  const invalid = validate(email, "-", false)
  if (invalid) return { ...invalid, email }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: NOT_CONFIGURED, email }

  const h = await headers()
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=/login/new-password`,
  })
  if (error) return { ...friendlyError(error.code, error.message), email }

  // Same answer whether or not there's an account, like sign-up (Figma 460:955, 460:1025).
  if (formData.get("resend"))
    return {
      notice: "If your email address is registered, another reset link is on its way. It may take a few minutes.",
      resent: true,
      email,
    }
  return {
    notice:
      "If an account exists for this email address, you’ll receive a link to reset your password. Check your spam folder if it doesn’t arrive.",
    email,
  }
}

/** Saves the new password for the person the reset link logged in. */
export async function setNewPassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = String(formData.get("password") ?? "")
  if (password.length < MIN_PASSWORD_LENGTH)
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`, field: "password" }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: NOT_CONFIGURED }

  const { error } = await supabase.auth.updateUser({ password })
  if (error?.code === "session_not_found" || error?.name === "AuthSessionMissingError")
    return { error: "Your reset link has expired. Ask for a new one from the log in page." }
  if (error?.code === "same_password") return { error: "That’s your current password. Choose a new one.", field: "password" }
  if (error) return friendlyError(error.code, error.message)

  // Figma "Password updated" (460:997); the reset link already logged them in, so they stay in.
  return { notice: "Your new password is saved, and you’re logged in." }
}

/** Ends the session; the account menu then loads the page afresh. */
export async function logOut() {
  const supabase = await createSupabaseServerClient()
  await supabase?.auth.signOut()
}
