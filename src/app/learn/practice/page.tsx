import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"

import { Practice } from "@/components/ratta/practice"
import { getLibrary } from "@/lib/library"
import { answersFor, fixedAround } from "@/lib/practice"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Practice · Rätta",
}

/** Cards per session (user's call, 2026-12-09): short sessions, oldest cards first. */
const SESSION_SIZE = 10

/** Today's practice (Figma "Practice / 01 Word order"): its own header with the progress, one sentence at a time. */
export default function PracticePage() {
  return (
    <Suspense fallback={<PracticeSkeleton />}>
      <PracticeSession />
    </Suspense>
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

/** While the session loads: the same header and a grey sentence, so nothing jumps when it arrives. */
function PracticeSkeleton() {
  const line = "rounded-full bg-foreground/7 motion-safe:animate-pulse"
  return (
    <div aria-busy className="flex min-h-dvh flex-1 flex-col bg-surface-paper">
      <header className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-5 px-6 pt-8 sm:grid-cols-[1fr_auto_1fr] sm:px-12">
        <span className="font-logo text-[34px] leading-none font-extrabold tracking-[-0.04em] text-brand">rätta</span>
        <div className={cn(line, "col-span-2 row-start-2 h-[5px] sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:w-[430px]")} />
      </header>
      <div className="flex flex-col items-center gap-[min(58px,5svh)] px-6 pt-[min(80px,10svh)] sm:pt-[min(164px,14svh)]">
        <div className={cn(line, "h-4 w-56")} />
        <div className={cn(line, "h-10 w-[min(520px,80vw)]")} />
      </div>
    </div>
  )
}
