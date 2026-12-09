import Link from "next/link"
import { Suspense } from "react"

import { logOut } from "@/app/login/actions"
import { Button, buttonVariants } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"
import { cn } from "@/lib/utils"

const PILL = "h-auto bg-card px-4.5 py-2.5 font-semibold hover:bg-card/80"

export function SiteHeader({ showAccount = true }: { showAccount?: boolean }) {
  return (
    <header className="relative z-10 flex items-center justify-between px-6 pt-8 sm:px-12">
      <Link
        href="/"
        className="rounded-md font-heading text-[34px] leading-none font-extrabold tracking-[-0.04em] text-brand outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        rätta
      </Link>
      {showAccount && (
        // The session is read at request time, so it streams in. The
        // placeholder holds the button's space so nothing shifts.
        <Suspense fallback={<span aria-hidden className={cn(buttonVariants({ variant: "ghost" }), PILL, "invisible")}>Log in</span>}>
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
      <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), PILL)}>
        Log in
      </Link>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden max-w-[220px] truncate text-sm text-muted-foreground sm:block" title={user.email}>
        {user.email}
      </span>
      <form action={logOut}>
        <Button type="submit" variant="ghost" className={PILL}>
          Log out
        </Button>
      </form>
    </div>
  )
}
