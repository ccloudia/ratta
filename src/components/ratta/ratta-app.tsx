"use client"

import Image from "next/image"
import { Suspense, use, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { toast } from "sonner"

import { ResultsCard } from "@/components/ratta/results-card"
import { WritingCard } from "@/components/ratta/writing-card"
import { STARTED_KEY, useCorrection } from "@/hooks/use-correction"
import { withMotion } from "@/lib/motion"
import type { Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

/**
 * The Correct page, under the shared header. `start` resolves to whether someone is logged in (unlocks "Like
 * me") and to "like-me" when My voice's "Use as Like me" is on; the page shows
 * at once and both apply when it arrives.
 */
const NOTHING = { originalText: "", suggestions: [] }
const noSubscription = () => () => {}

type StartState = { loggedIn: boolean; tone: Tone | null }

export function RattaApp({ start }: { start?: Promise<StartState> }) {
  // "From print to prose": the results arrive through a view transition, and
  // every way back to the editor reverses it (src/lib/motion.ts).
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const correction = useCorrection({ reveal: withMotion, isLoggedIn })
  // While a correction streams in, show it; otherwise the last complete one.
  const shown = correction.phase === "results" ? (correction.draft ?? correction.result) : null
  // Write is the welcome page, until the first correction or login. After that
  // a new text starts on the corrections page (user's call, 2026-12-17).
  // layout.tsx hides the server's Write page for those who've started.
  const started = useSyncExternalStore(noSubscription, () => localStorage.getItem(STARTED_KEY) !== null, () => false)
  const showResults = shown !== null || started
  // Apart, so logging out with a result on screen doesn't set it again.
  useEffect(() => {
    if (correction.result) localStorage.setItem(STARTED_KEY, "1")
  }, [correction.result])
  useEffect(() => {
    if (isLoggedIn) localStorage.setItem(STARTED_KEY, "1")
  }, [isLoggedIn])

  // The logo and "Correct" link to "/", where we already are: on results, they
  // start a new text instead. They sit in the shared header,
  // so listen on the document, before the link itself does.
  useEffect(() => {
    if (!shown) return
    function onClick(event: MouseEvent) {
      // ⌘/Ctrl/Shift-click still opens a new tab or window.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
      if (!(event.target as Element).closest('header a[href="/"]')) return
      event.preventDefault()
      let restore: (() => void) | undefined
      void withMotion(() => {
        restore = correction.startNew()
      })
      toast("Started a new text", {
        action: { label: "Back to result", onClick: () => restore && withMotion(restore) },
        duration: 8000,
      })
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  })

  return (
    <div className="flex flex-1 flex-col">
      {/* Write has its cut-paper collage in the writing card; results have a
          print in the lower margin (Figma "Print / margin — ä": its render
          of the 221×110 corner that shows, flush bottom left; darken blends
          its paper into the page). */}
      {showResults && (
        <Image
          src="/art/margin-print-a.png"
          alt=""
          aria-hidden
          width={221}
          height={110}
          // Same name as the collage: "From print to prose" morphs one into the other.
          style={{ viewTransitionName: "ratta-print" }}
          className="pointer-events-none fixed bottom-0 left-0 mix-blend-darken max-lg:hidden"
        />
      )}
      {start && (
        <Suspense>
          <Start
            state={start}
            // Never on results: there a new tone checks the text again.
            onTone={(tone) => correction.phase === "writing" && correction.changeTone(tone)}
            onLoggedIn={setIsLoggedIn}
          />
        </Suspense>
      )}
      <main
        className={cn(
          "relative z-10 flex flex-1 justify-center px-4 pt-8 pb-16 sm:px-6",
          // Vertical position as in the Figma frames. The results card is
          // top-anchored and hugs its content (F7, 2026-12-06; it used to
          // grow to the bottom of the screen).
          showResults
            ? "flex-col items-center justify-start pb-16 lg:pt-[30px]"
            : "items-center sm:pb-[162px] lg:items-start lg:px-0 lg:pt-2 lg:pb-0"
        )}
      >
        {showResults ? (
          <ResultsCard
            result={shown ?? NOTHING}
            fresh={!shown}
            text={correction.text}
            onTextChange={correction.setText}
            onStartNew={correction.startNew}
            streaming={correction.draft !== null}
            appliedText={correction.appliedText}
            tone={correction.tone}
            onToneChange={correction.changeTone}
            activeId={correction.activeId}
            onSelect={correction.toggleActive}
            onNewText={correction.correctNew}
            loading={correction.loading}
            error={correction.error}
            isLoggedIn={isLoggedIn}
          />
        ) : (
          <WritingCard
            text={correction.text}
            onTextChange={correction.setText}
            tone={correction.tone}
            onToneChange={correction.changeTone}
            onSubmit={correction.submit}
            // The print-on-paper intro plays only on a fresh page, not when
            // coming back from the results (that's the reverse transition).
            intro={correction.result === null}
            loading={correction.loading}
            error={correction.error}
            isLoggedIn={isLoggedIn}
          />
        )}
      </main>
    </div>
  )
}

function Start({
  state,
  onTone,
  onLoggedIn,
}: {
  state: Promise<StartState>
  onTone: (tone: Tone) => void
  onLoggedIn: (loggedIn: boolean) => void
}) {
  const resolved = use(state)
  // Once, on arrival: later tone picks are the user's. Coming back from Learn
  // resolves it again, so only a changed default counts.
  const applied = useRef<Tone | null>(null)
  useEffect(() => {
    if (resolved.tone && resolved.tone !== applied.current) onTone(resolved.tone)
    // After the tone: a result brought back from before logging in keeps its own.
    onLoggedIn(resolved.loggedIn)
    applied.current = resolved.tone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved])
  return null
}
