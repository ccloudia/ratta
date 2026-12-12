import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"

import { Practice } from "@/components/ratta/practice"
import { SiteHeader } from "@/components/ratta/site-header"
import { getLibrary } from "@/lib/library"
import { answersFor, fixedAround } from "@/lib/practice"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Practice · Rätta",
}

/** Cards per session (user's call, 2026-12-09): short sessions, oldest cards first. */
const SESSION_SIZE = 10

/** Today's practice (Figma "Logged in – Learn / Practice"). No background art: one task, nothing behind it. */
export default function PracticePage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col">
      <SiteHeader current="learn" />
      <main className="relative z-10 flex flex-1 justify-center px-6 pt-10 pb-16 sm:px-12">
        <Suspense fallback={<PracticeSkeleton />}>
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

/** While the session loads: the same layout with grey lines, so nothing jumps when the card arrives. */
function PracticeSkeleton() {
  const line = "rounded-full bg-foreground/7 motion-safe:animate-pulse"
  return (
    <div aria-busy className="flex w-full max-w-[744px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className={cn(line, "h-4 w-24")} />
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">Today’s practice</h1>
        <div className={cn(line, "hidden h-4 w-80 sm:block")} />
      </div>
      <div className="flex flex-col gap-6 rounded-[28px] bg-card px-6 py-7 shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] sm:px-8">
        <div className="flex flex-col gap-3">
          <div className={cn(line, "h-3 w-32")} />
          <div className={cn(line, "h-[7px] w-full")} />
        </div>
        <div className="flex h-[180px] flex-col gap-4 rounded-2xl bg-background px-5 pt-5 sm:px-7 sm:pt-[26px]">
          <div className={cn(line, "h-3 w-24")} />
          <div className={cn(line, "h-7 w-[85%]")} />
          <div className={cn(line, "h-7 w-[50%]")} />
        </div>
        <div className={cn(line, "h-[84px] w-full rounded-xl")} />
      </div>
    </div>
  )
}
