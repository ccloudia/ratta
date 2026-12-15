"use client"

import Image from "next/image"
import { Suspense, use, useEffect, useRef, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { ResultsCard } from "@/components/ratta/results-card"
import { WritingCard } from "@/components/ratta/writing-card"
import { useCorrection } from "@/hooks/use-correction"
import { withMotion } from "@/lib/motion"
import type { Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

/**
 * `header` is the SiteHeader, rendered on the server (it reads the login
 * session). `start` resolves to whether someone is logged in (unlocks "Like
 * me") and to "like-me" when My voice's "Use as Like me" is on; the page shows
 * at once and both apply when it arrives.
 */
type StartState = { loggedIn: boolean; tone: Tone | null }

export function RattaApp({ header, start }: { header: ReactNode; start?: Promise<StartState> }) {
  // "From print to prose": the results arrive through a view transition, and
  // every way back to the editor reverses it (src/lib/motion.ts).
  const correction = useCorrection({ reveal: withMotion })
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  // While a correction streams in, show it; otherwise the last complete one.
  const shown = correction.draft ?? correction.result
  const showResults = correction.phase === "results" && shown

  return (
    <div className="group/app relative isolate flex min-h-dvh flex-1 flex-col bg-surface-paper">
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
      {/* The logo (and "Correct" tab) link to "/", where we already are: on
          results, take them back to an empty Write screen instead. */}
      <div
        className="contents"
        onClickCapture={(event) => {
          // ⌘/Ctrl/Shift-click still opens a new tab or window.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
          if (!showResults || !(event.target as Element).closest('a[href="/"]')) return
          event.preventDefault()
          let restore: (() => void) | undefined
          void withMotion(() => {
            restore = correction.startNew()
          })
          toast("Started a new text", {
            action: { label: "Back to result", onClick: () => restore && withMotion(restore) },
            duration: 8000,
          })
        }}
      >
        {header}
      </div>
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
            ? "flex-col items-center justify-start pb-16 lg:pt-[27px]"
            : "items-center sm:pb-[162px] lg:items-start lg:px-0 lg:pt-[91px] lg:pb-16"
        )}
      >
        {showResults ? (
          <ResultsCard
            result={shown!}
            streaming={correction.draft !== null}
            appliedText={correction.appliedText}
            tone={correction.tone}
            onToneChange={correction.changeTone}
            activeId={correction.activeId}
            onSelect={correction.toggleActive}
            onKeep={correction.keep}
            onUndo={correction.undo}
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
    onLoggedIn(resolved.loggedIn)
    if (resolved.tone && resolved.tone !== applied.current) onTone(resolved.tone)
    applied.current = resolved.tone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved])
  return null
}
