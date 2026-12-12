"use client"

import Image from "next/image"
import { Suspense, use, useEffect, useState, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { toast } from "sonner"

import { ResultsCard } from "@/components/ratta/results-card"
import { WritingCard } from "@/components/ratta/writing-card"
import { useCorrection } from "@/hooks/use-correction"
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
  const correction = useCorrection()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  // While a correction streams in, show it; otherwise the last complete one.
  const shown = correction.draft ?? correction.result
  const showResults = correction.phase === "results" && shown

  return (
    <div className="group/app relative isolate flex min-h-dvh flex-1 flex-col bg-surface-paper">
      {/* Write has its cut-paper collage in the writing card; results have a
          print in the lower margin (Figma "Print / lower margin", 345×259,
          216px off the left edge and 151px below the bottom). */}
      {showResults && (
        <Image
          src="/art/margin-print.png"
          alt=""
          aria-hidden
          width={345}
          height={259}
          // Same name as the collage: "From print to prose" morphs one into the other.
          style={{ viewTransitionName: "ratta-print" }}
          className="pointer-events-none fixed bottom-[-151px] left-[-216px] max-lg:hidden"
        />
      )}
      {header}
      {start && (
        <Suspense>
          <Start state={start} onTone={correction.changeTone} onLoggedIn={setIsLoggedIn} />
        </Suspense>
      )}
      <main
        className={cn(
          "relative z-10 flex flex-1 justify-center px-4 pt-8 pb-16 sm:px-6",
          // Vertical position as in the Figma frames. The results card is
          // top-anchored and hugs its content, with the chat bar right under
          // it (F7, 2026-12-06; it used to grow to the bottom of the screen).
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
            onBack={correction.backToWriting}
            onEdit={correction.editCorrected}
            onNewText={correction.correctNew}
            onStartNew={() => {
              const restore = correction.startNew()
              toast("Started a new text", {
                action: { label: "Back to result", onClick: restore },
                duration: 8000,
              })
            }}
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
            onSubmit={() => withMotion(correction.submit)}
            loading={correction.loading}
            error={correction.error}
            isLoggedIn={isLoggedIn}
          />
        )}
      </main>
    </div>
  )
}

/**
 * Figma "Motion study / Write to Corrections" ("From print to prose"):
 * Correct text runs as a view transition, so the collage slides down-left
 * into the corner print and the editor widens into the corrected text
 * (names "ratta-print" and "ratta-text"). The rest of the page cross-fades
 * at the browser's 250ms. Reduced motion, or a browser without view
 * transitions: straight to the result.
 *
 * Timings are set on the animations themselves: Next's CSS build dropped
 * ::view-transition-* rules from globals.css (2026-12-12).
 */
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)"

/**
 * Per part of the transition. The print slides the whole way (in-out, so the
 * slide reads as a slide) while it cross-fades into the corner print. The
 * text widens fast; its old and new versions don't overlap: the editor text
 * fades out first, then the corrected text fades in. The rest of the page
 * (root) lets go of the old screen quickly.
 */
const MOTION: [pseudo: string, timing: OptionalEffectTiming][] = [
  ["::view-transition-group(ratta-print)", { duration: 900, easing: EASE_IN_OUT }],
  ["::view-transition-old(ratta-print)", { duration: 900 }],
  ["::view-transition-new(ratta-print)", { duration: 900 }],
  ["::view-transition-group(ratta-text)", { duration: 550, easing: EASE_OUT }],
  ["::view-transition-old(ratta-text)", { duration: 150 }],
  ["::view-transition-new(ratta-text)", { delay: 150, duration: 400, fill: "backwards" }],
  ["::view-transition-old(root)", { duration: 150 }],
]

function withMotion(change: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduce || !document.startViewTransition) return change()
  const transition = document.startViewTransition(() => flushSync(change))
  transition.ready
    .then(() => {
      for (const animation of document.getAnimations()) {
        const pseudo = (animation.effect as KeyframeEffect | null)?.pseudoElement
        const timing = MOTION.find(([name]) => name === pseudo)?.[1]
        if (timing) animation.effect?.updateTiming(timing)
      }
    })
    .catch(() => {}) // skipped transitions just show the result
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
  // Once, on arrival: later tone picks are the user's.
  useEffect(() => {
    onLoggedIn(resolved.loggedIn)
    if (resolved.tone) onTone(resolved.tone)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved])
  return null
}
