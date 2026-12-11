import type { Metadata } from "next"
import { Suspense } from "react"

import { BackgroundArt } from "@/components/ratta/background-art"
import { Library, LibrarySkeleton } from "@/components/ratta/library"
import { SiteHeader } from "@/components/ratta/site-header"

export const metadata: Metadata = {
  title: "My library · Rätta",
}

export default function LearnPage({ searchParams }: PageProps<"/learn">) {
  return (
    <div className="group/page relative isolate flex min-h-dvh flex-1 flex-col">
      {/* No art while the library is empty: the hand-drawn cards stand alone. */}
      <BackgroundArt className="group-has-data-empty-library/page:hidden" />
      <SiteHeader current="learn" />
      <main className="relative z-10 flex-1 px-6 pt-10 pb-16 sm:px-12">
        {/* The library reads the session and ?tab, both at request time. */}
        <Suspense fallback={<LibrarySkeleton />}>
          <LibraryForTab searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  )
}

async function LibraryForTab({ searchParams }: { searchParams: PageProps<"/learn">["searchParams"] }) {
  const { tab } = await searchParams
  return <Library tab={tab === "done" ? "done" : "practise"} />
}
