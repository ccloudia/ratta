import { Suspense } from "react"
import { redirect } from "next/navigation"

import { Practice } from "@/components/ratta/practice"
import { SiteHeader } from "@/components/ratta/site-header"
import { getLibrary } from "@/lib/library"
import { answersFor, fixedAround } from "@/lib/practice"

/** Cards per session (user's call, 2026-12-09): short sessions, oldest cards first. */
const SESSION_SIZE = 10

/** Today's practice (Figma "Logged in – Learn / Practice"). No background art: one task, nothing behind it. */
export default function PracticePage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col">
      <SiteHeader current="learn" />
      <main className="relative z-10 flex flex-1 justify-center px-6 pt-10 pb-16 sm:px-12">
        <Suspense>
          <PracticeSession />
        </Suspense>
      </main>
    </div>
  )
}

async function PracticeSession() {
  const cards = await getLibrary()
  if (!cards) redirect("/login")

  const session = cards
    .filter((card) => !card.masteredAt)
    .reverse() // getLibrary is newest first
    .slice(0, SESSION_SIZE)
    .map((card) => ({ ...card, answers: answersFor(card, cards), fixed: fixedAround(card, cards) }))

  return <Practice cards={session} />
}
