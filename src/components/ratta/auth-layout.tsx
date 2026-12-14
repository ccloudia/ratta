import Image from "next/image"
import type { ReactNode } from "react"

import { SiteHeader } from "@/components/ratta/site-header"

/**
 * Log in and new password (Figma "Log in / Welcome back", 414:923): the
 * cut-out collage as a frontispiece on the left (584 wide, on the page's
 * paper; the art 720×900, 110px off its left edge and 79px down, under
 * the wordmark), the form centred in the rest.
 * Phones and tablets: the form alone, under the wordmark.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col bg-surface-paper lg:flex-row">
      <div aria-hidden className="relative hidden w-[584px] shrink-0 overflow-hidden lg:block">
        <Image
          src="/art/login-collage.png"
          alt=""
          width={960}
          height={1200}
          sizes="720px"
          loading="eager"
          fetchPriority="high"
          className="absolute top-[79px] left-[-110px] h-[900px] w-[720px] max-w-none"
        />
      </div>
      {/* The wordmark sits on the collage on wide screens. */}
      <div className="relative z-20 lg:absolute lg:inset-x-0 lg:top-0">
        <SiteHeader showAccount={false} />
      </div>
      <main className="relative z-10 flex flex-1 items-center justify-center px-6 pt-10 pb-16 sm:px-12 lg:py-16">
        <div className="w-full max-w-[444px]">{children}</div>
      </main>
    </div>
  )
}
