import Link from "next/link"
import { Suspense } from "react"

import { AccountMenu } from "@/components/ratta/account-menu"
import { SectionNav } from "@/components/ratta/section-nav"
import { Wordmark } from "@/components/ratta/wordmark"
import { buttonVariants } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"
import { cn } from "@/lib/utils"

/* Figma "Action / Log in": Secondary button, 88×40. */
const PILL = "h-10 w-[88px] font-semibold"

export function SiteHeader({ showAccount = true }: { showAccount?: boolean }) {
  return (
    // Phones: the tabs drop to their own row under the wordmark. From sm up:
    // wordmark, centred tabs, account, as in Figma.
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-y-4 px-6 pt-8 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-12">
      <Wordmark />
      {showAccount && (
        // The session is read at request time, so it streams in. The
        // placeholder holds the button's space so nothing shifts.
        <Suspense fallback={<span aria-hidden className={cn(buttonVariants({ variant: "outline" }), PILL, "invisible sm:col-start-3 sm:justify-self-end")}>Log in</span>}>
          <Account />
        </Suspense>
      )}
    </header>
  )
}

async function Account() {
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
      <SectionNav />
      <div className="sm:col-start-3 sm:justify-self-end">
        <AccountMenu email={user.email} />
      </div>
    </>
  )
}
