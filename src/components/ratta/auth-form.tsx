"use client"

import { useActionState, useState } from "react"
import { useSearchParams } from "next/navigation"

import { Icon } from "@/components/ratta/icon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { logIn, signUp } from "@/app/login/actions"
import { MIN_PASSWORD_LENGTH } from "@/app/login/rules"

type Mode = "login" | "signup"

const COPY: Record<Mode, { title: string; submit: string; pending: string; switchPrompt: string; switchLabel: string }> = {
  login: {
    title: "Log in",
    submit: "Log in",
    pending: "Logging in…",
    switchPrompt: "New to Rätta?",
    switchLabel: "Create an account",
  },
  signup: {
    title: "Create your account",
    submit: "Create account",
    pending: "Creating account…",
    switchPrompt: "Already have an account?",
    switchLabel: "Log in",
  },
}

const FIELD = "h-11 rounded-lg px-3.5 text-[15px] md:text-[15px]"

/**
 * One card for both logging in and signing up, switched in place. Each mode
 * has its own form state, so an error in one doesn't show in the other.
 */
export function AuthForm() {
  const [mode, setMode] = useState<Mode>("login")
  const [showPassword, setShowPassword] = useState(false)
  const [loginState, loginAction, loginPending] = useActionState(logIn, undefined)
  const [signupState, signupAction, signupPending] = useActionState(signUp, undefined)
  const confirmFailed = useSearchParams().get("confirm") === "failed"

  const state = mode === "login" ? loginState : signupState
  const pending = mode === "login" ? loginPending : signupPending
  const copy = COPY[mode]

  if (state?.notice) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-[32px] leading-10 font-bold tracking-[-0.02em] text-foreground">Check your email</h1>
        <p role="status" className="text-[15px] leading-6 text-muted-foreground">
          {state.notice}
        </p>
        <Button variant="outline" className="h-11 w-full text-[15px] font-semibold" onClick={() => setMode("login")}>
          Back to log in
        </Button>
      </div>
    )
  }

  const emailInvalid = state?.field === "email" || state?.field === "both"
  const passwordInvalid = state?.field === "password" || state?.field === "both"
  const error = state?.error ?? (confirmFailed && !state ? "That confirmation link didn’t work. It may have expired: log in or sign up again to get a new one." : null)

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-10 font-bold tracking-[-0.02em] text-foreground">{copy.title}</h1>
        <p className="text-[15px] leading-6 text-muted-foreground">
          Save your feedback and unlock the “Like me” tone.
        </p>
      </div>

      {/* key: switching modes starts a fresh form, so the browser's
          password manager sees "new password" vs "current password". */}
      <form key={mode} action={mode === "login" ? loginAction : signupAction} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={state?.email}
            autoFocus
            aria-invalid={emailInvalid || undefined}
            className={FIELD}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={mode === "signup" ? MIN_PASSWORD_LENGTH : undefined}
              aria-invalid={passwordInvalid || undefined}
              aria-describedby={mode === "signup" ? "password-hint" : undefined}
              className={`${FIELD} pr-11`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1.5 size-8 -translate-y-1/2 text-muted-foreground"
            >
              <Icon name={showPassword ? "eye-off" : "eye"} />
            </Button>
          </div>
          {mode === "signup" && (
            <p id="password-hint" className="text-[13px] text-muted-foreground">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          )}
        </div>

        {error && (
          <Alert variant="destructive" aria-live="polite" className="border-0 bg-transparent p-0">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="cta" className="mt-1 w-full" disabled={pending}>
          {pending && <Spinner aria-hidden />}
          {pending ? copy.pending : copy.submit}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {copy.switchPrompt}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login")
            setShowPassword(false)
          }}
          className="rounded-sm font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {copy.switchLabel}
        </button>
      </p>
    </div>
  )
}
