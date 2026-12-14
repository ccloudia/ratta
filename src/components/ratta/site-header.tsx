import Link from "next/link"
import { Suspense } from "react"

import { AccountMenu } from "@/components/ratta/account-menu"
import { buttonVariants } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"
import { cn } from "@/lib/utils"

/* Figma "Action / Log in": Secondary button, 88×40. */
const PILL = "h-10 w-[88px] font-semibold"

/** The three sections of the logged-in app (Figma 494:957, the header). */
const SECTIONS = [
  { id: "correct", label: "Correct", href: "/" },
  { id: "learn", label: "Learn", href: "/learn" },
  { id: "personalize", label: "Personalize", href: "/personalize" },
] as const

export type Section = (typeof SECTIONS)[number]["id"]

export function SiteHeader({ showAccount = true, current = "correct" }: { showAccount?: boolean; current?: Section }) {
  return (
    // Phones: the tabs drop to their own row under the wordmark. From sm up:
    // wordmark, centred tabs, account, as in Figma.
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-y-4 px-6 pt-8 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-12">
      <Link
        href="/"
        className="rounded-md font-heading text-[34px] leading-none font-extrabold tracking-[-0.04em] text-brand outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        rätta
      </Link>
      {showAccount && (
        // The session is read at request time, so it streams in. The
        // placeholder holds the button's space so nothing shifts.
        <Suspense fallback={<span aria-hidden className={cn(buttonVariants({ variant: "outline" }), PILL, "invisible sm:col-start-3 sm:justify-self-end")}>Log in</span>}>
          <Account current={current} />
        </Suspense>
      )}
    </header>
  )
}

async function Account({ current }: { current: Section }) {
  const user = await getCurrentUser()

  if (!user) {
    return (
      // Stronger hover than the Secondary token's lime-50, which barely shows on the paper (user's call, 2026-12-14).
      <Link
        href="/login"
        className={cn(buttonVariants({ variant: "outline" }), PILL, "hover:bg-accent active:bg-action-primary-hover sm:col-start-3 sm:justify-self-end")}
      >
        Log in
      </Link>
    )
  }

  return (
    <>
      <nav aria-label="Sections" className="order-last flex w-full justify-center sm:order-none sm:w-auto">
        {/* Figma 494:957: plain links 45 apart; the current one burgundy, with a 2px rule 6 under the text. */}
        <div className="flex gap-[45px]">
          {SECTIONS.map((section) => {
            const active = section.id === current
            return (
              <Link
                key={section.id}
                href={section.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-sm py-1 text-[15px] leading-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "font-semibold text-text-correction after:absolute after:inset-x-0 after:top-[30px] after:h-0.5 after:bg-text-correction"
                    : "text-foreground transition-colors hover:text-text-correction"
                )}
              >
                {section.label}
              </Link>
            )
          })}
        </div>
      </nav>
      <div className="sm:col-start-3 sm:justify-self-end">
        <AccountMenu email={user.email} />
      </div>
    </>
  )
}
