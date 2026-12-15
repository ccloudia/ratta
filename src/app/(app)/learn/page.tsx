import type { Metadata } from "next"
import { Suspense } from "react"

import { Library, LibrarySkeleton } from "@/components/ratta/library"

export const metadata: Metadata = {
  title: "Learn · Rätta",
}

/** Plain paper, no art (Figma "Learn / MVP"). */
export default function LearnPage() {
  return (
    <main className="relative z-10 flex-1 px-6 pt-10 pb-16 sm:px-12">
      {/* The library reads the session at request time. */}
      <Suspense fallback={<LibrarySkeleton />}>
        <Library />
      </Suspense>
    </main>
  )
}
