"use client"

import { useActionState, useState, type ReactNode } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { Icon } from "@/components/ratta/icon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { logIn, sendResetLink, setNewPassword, signUp } from "@/app/login/actions"
import { MIN_PASSWORD_LENGTH } from "@/app/login/rules"
import { STARTED_KEY } from "@/hooks/use-correction"

type Mode = "login" | "signup" | "reset"

const COPY: Record<Mode, { title: ReactNode; submit: string; pending: string; switchPrompt?: string; switchLabel: string }> = {
  login: {
    // Figma "Log in / Welcome back" (414:923); no intro line (user's call, 2026-12-14).
    title: "Welcome back",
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
  reset: {
    // Figma "Password reset / 01" (460:934): no intro, a lone link back.
    title: "Reset your password",
    submit: "Send reset link",
    pending: "Sending…",
    switchLabel: "Back to log in",
  },
}

/*
 * Figma "Log in / Welcome back" (414:923) and "Authentication / Password"
 * (457:1199): a field is a 15px label over its text and one rule, no box
 * (label 0, text area 26–74, rule at 75; masked dots 2px apart).
 */
const LABEL = "text-[15px] leading-[18px] font-normal text-foreground"
const FIELD =
  "mt-2 h-[50px] rounded-none border-0 border-b border-neutral-500 bg-transparent px-0 py-0 text-[18px] text-foreground shadow-none focus-visible:border-foreground focus-visible:shadow-[inset_0_-1px_0_var(--foreground)] focus-visible:ring-0 aria-invalid:border-destructive aria-invalid:ring-0 md:text-[18px] dark:bg-transparent [&[type=password]]:tracking-[2px]" +
  // The browser's blue autofill box, painted over with the page's paper.
  " autofill:shadow-[inset_0_0_0_50px_var(--surface-paper)] autofill:[-webkit-text-fill-color:var(--foreground)] autofill:focus-visible:shadow-[inset_0_-1px_0_var(--foreground),inset_0_0_0_50px_var(--surface-paper)]"
/** The Lora headline over the form. */
const TITLE = "font-serif text-[40px] leading-[46px] font-normal tracking-[-0.03em] text-foreground sm:text-[54px] sm:leading-[60px]"
/** The eye at the end of a password field: 44px target, burgundy 24px icon. */
/** Text under a notice's headline (Figma "Password reset" 02–04). */
const BODY = "mt-4 text-[17px] leading-[25px] text-muted-foreground"
/** The underlined burgundy link under a form or notice; taller to tap on touch screens. */
const LINK =
  "rounded-sm font-semibold text-text-correction underline underline-offset-2 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3.5 pointer-coarse:py-3.5"
const SUBMIT = "h-[52px] w-full text-base"
const SHOW =
  "absolute right-0 bottom-[3px] grid size-11 place-items-center rounded-sm text-text-correction outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/**
 * One form for logging in, signing up and resetting, switched in place. Each mode
 * has its own form state, so an error in one doesn't show in the other.
 */
export function AuthForm() {
  const searchParams = useSearchParams()
  const confirmFailed = searchParams.get("confirm") === "failed"
  const resetFailed = searchParams.get("reset") === "failed"
  // A failed link opens the form that sends a new one.
  const [mode, setMode] = useState<Mode>(confirmFailed ? "signup" : resetFailed ? "reset" : "login")
  /** What's typed, kept when switching between log in, sign up and reset. */
  const [email, setEmail] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loginState, loginAction, loginPending] = useActionState(logIn, undefined)
  const [signupState, signupAction, signupPending] = useActionState(signUp, undefined)
  const [resetState, resetAction, resetPending] = useActionState(sendResetLink, undefined)
  // "Use a different email address" puts the notice away for this state.
  const [dismissed, setDismissed] = useState<typeof resetState>()

  const state = { login: loginState, signup: signupState, reset: resetState }[mode]
  const pending = { login: loginPending, signup: signupPending, reset: resetPending }[mode]
  const copy = COPY[mode]

  // Figma "Password reset / 02 — Check your email" (460:955) and "Link resent" (460:1025).
  if (state?.notice && state !== dismissed && mode !== "reset") {
    return (
      <div className="flex flex-col gap-6">
        <h1 className={TITLE}>Check your email</h1>
        <p role="status" className="text-[15px] leading-6 text-muted-foreground">
          {state.notice}
        </p>
        <Button
          variant="outline"
          className="h-[50px] w-full"
          onClick={() => {
            setDismissed(state)
            setMode("login")
          }}
        >
          Back to log in
        </Button>
      </div>
    )
  }
  if (state?.notice && state !== dismissed) {
    const canResend = mode === "reset" && !state.resent
    return (
      <div className="flex flex-col">
        <h1 className={TITLE}>{state.resent ? "Check again" : "Check your email"}</h1>
        <p role="status" className={BODY}>
          {state.notice}
        </p>
        {canResend ? (
          <form action={resetAction} className="mt-10">
            <input type="hidden" name="email" value={state.email ?? ""} />
            <input type="hidden" name="resend" value="1" />
            <Button type="submit" size="cta" className={SUBMIT} disabled={pending}>
              {pending && <Spinner aria-hidden />}
              {pending ? "Sending…" : "Resend link"}
            </Button>
          </form>
        ) : (
          <Button size="cta" className={`mt-10 ${SUBMIT}`} onClick={() => setMode("login")}>
            Back to log in
          </Button>
        )}
        <p className="mt-[30px] text-center text-[15px] leading-[18px]">
          <button type="button" onClick={() => setDismissed(state)} className={LINK}>
            Use a different email address
          </button>
        </p>
      </div>
    )
  }

  const emailInvalid = state?.field === "email" || state?.field === "both"
  const passwordInvalid = state?.field === "password" || state?.field === "both"
  // Until the form is sent, say why a failed link landed here.
  const linkError = state
    ? null
    : confirmFailed && mode === "signup"
      ? "That confirmation link didn’t work. It may have expired: sign up again with the same email to get a new one."
      : resetFailed && mode === "reset"
        ? "That reset link didn’t work. It may have expired: ask for a new one."
        : null
  const error = state?.error ?? linkError

  return (
    <div className="flex flex-col">
      <h1 className={TITLE}>{copy.title}</h1>

      {/* key: switching modes starts a fresh form, so the browser's
          password manager sees "new password" vs "current password". */}
      <form key={mode} onSubmit={() => mode !== "reset" && localStorage.setItem(STARTED_KEY, "1")} action={{ login: loginAction, signup: signupAction, reset: resetAction }[mode]} className={`${mode === "reset" ? "mt-[62px]" : "mt-[54px]"} flex flex-col gap-[30px]`} noValidate>
        <div className="flex flex-col">
          <Label htmlFor="email" className={LABEL}>
            Email address
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={email || state?.email}
            onChange={(event) => setEmail(event.target.value)}
            autoFocus
            aria-invalid={emailInvalid || undefined}
            className={FIELD}
          />
        </div>

        {/* Reset only needs the email. */}
        <div className={mode === "reset" ? "hidden" : "flex flex-col"}>
          {/* "Forgot password?" sits on the label's row (Figma). */}
          <div className="flex items-baseline justify-between gap-4">
            <Label htmlFor="password" className={LABEL}>
              Password
            </Label>
            {mode === "login" && (
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="rounded-sm text-sm leading-[18px] text-text-correction underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3.5 pointer-coarse:py-3.5"
              >
                Forgot password?
              </button>
            )}
          </div>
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
              className={`${FIELD} pr-14`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className={SHOW}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} />
            </button>
          </div>
          {mode === "signup" && (
            <p id="password-hint" className="mt-2 text-[13px] text-muted-foreground">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          )}
        </div>

        {error && (
          <Alert variant="destructive" aria-live="polite" className="border-0 bg-transparent p-0">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="cta" className={`${mode === "reset" ? "mt-2.5" : "mt-5"} ${SUBMIT}`} disabled={pending}>
          {pending && <Spinner aria-hidden />}
          {pending ? copy.pending : copy.submit}
        </Button>
      </form>

      <p className="mt-[30px] text-center text-[15px] leading-[18px] text-muted-foreground">
        {copy.switchPrompt && `${copy.switchPrompt} `}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login")
            setShowPassword(false)
          }}
          className={LINK}
        >
          {copy.switchLabel}
        </button>
      </p>
    </div>
  )
}

/** /login/new-password: where a reset link lands, already logged in. */
export function NewPasswordForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [state, action, pending] = useActionState(setNewPassword, undefined)

  // Figma "Password reset / 04 — Password updated" (460:997): a 48px headline.
  if (state?.notice) {
    return (
      <div className="flex flex-col">
        <h1 className="font-serif text-[40px] leading-[46px] font-normal tracking-[-0.03em] text-foreground sm:text-[48px] sm:leading-[60px]">
          Password updated
        </h1>
        <p role="status" className={BODY}>
          {state.notice}
        </p>
        <Link href="/" className={buttonVariants({ size: "cta", className: `mt-10 ${SUBMIT}` })}>
          Start writing
        </Link>
      </div>
    )
  }

  // Figma "Password reset / 03 — Choose a new password" (460:976).
  return (
    <div className="flex flex-col">
      <h1 className={TITLE}>Choose a new password</h1>

      <form action={action} className="mt-[62px] flex flex-col gap-[30px]" noValidate>
        <div className="flex flex-col">
          <Label htmlFor="password" className={LABEL}>
            New password
          </Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoFocus
              aria-invalid={state?.field === "password" || undefined}
              aria-describedby="password-hint"
              className={`${FIELD} pr-14`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className={SHOW}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} />
            </button>
          </div>
          <p id="password-hint" className="mt-2 text-[13px] text-muted-foreground">
            At least {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>

        {state?.error && (
          <Alert variant="destructive" aria-live="polite" className="border-0 bg-transparent p-0">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="cta" className={`mt-2.5 ${SUBMIT}`} disabled={pending}>
          {pending && <Spinner aria-hidden />}
          {pending ? "Saving…" : "Save new password"}
        </Button>
      </form>

      <p className="mt-[30px] text-center text-[15px] leading-[18px]">
        <Link href="/login" className={LINK}>
          Back to log in
        </Link>
      </p>
    </div>
  )
}
