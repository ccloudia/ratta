import type { Metadata } from "next"
import { Suspense } from "react"

import { Library, LibrarySkeleton } from "@/components/ratta/library"
import { SiteHeader } from "@/components/ratta/site-header"

export const metadata: Metadata = {
  title: "My library · Rätta",
}

/** Plain paper, no art (Figma "Learn / MVP"). */
export default function LearnPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col bg-surface-paper">
      <SiteHeader current="learn" />
      <main className="relative z-10 flex-1 px-6 pt-10 pb-16 sm:px-12">
        {/* The library reads the session at request time. */}
        <Suspense fallback={<LibrarySkeleton />}>
          <Library />
        </Suspense>
      </main>
    </div>
  )
}
