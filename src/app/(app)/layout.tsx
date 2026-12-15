import type { ReactNode } from "react"

import { SiteHeader } from "@/components/ratta/site-header"

/**
 * Correct, Learn and Personalize share one header: it stays in place while the
 * page under it changes, so the menu never blinks and its line can slide.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col bg-surface-paper">
      <SiteHeader />
      {children}
    </div>
  )
}
