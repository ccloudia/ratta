"use client"

import { Suspense, use, useEffect, type ReactNode } from "react"

import { BackgroundArt } from "@/components/ratta/background-art"
import { ResultsCard } from "@/components/ratta/results-card"
import { WritingCard } from "@/components/ratta/writing-card"
import { useCorrection } from "@/hooks/use-correction"
import type { Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

/**
 * `header` is the SiteHeader, rendered on the server (it reads the login
 * session). `startTone` resolves to "like-me" when My voice's "Use as Like me"
 * is on; the page shows at once and the tone switches when it arrives.
 */
export function RattaApp({ header, startTone }: { header: ReactNode; startTone?: Promise<Tone | null> }) {
  const correction = useCorrection()
  // While a correction streams in, show it; otherwise the last complete one.
  const shown = correction.draft ?? correction.result
  const showResults = correction.phase === "results" && shown

  return (
    <div className="group/app relative isolate flex min-h-dvh flex-1 flex-col">
      {/* Same art on both screens (user's call, 2026-12-01). The Figma
          "Resultat – Chat" art is still available as variant="results". */}
      <BackgroundArt />
      {header}
      {startTone && (
        <Suspense>
          <StartTone tone={startTone} onTone={correction.changeTone} />
        </Suspense>
      )}
      <main
        className={cn(
          "relative z-10 flex flex-1 justify-center px-4 pt-8 pb-16 sm:px-6",
          // Vertical position as in the Figma frames. The results card is
          // top-anchored and hugs its content, with the chat bar right under
          // it (F7, 2026-12-06; it used to grow to the bottom of the screen).
          showResults ? "flex-col items-center justify-start pb-16 sm:pt-[18px]" : "items-center sm:pb-[162px]"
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
            loading={correction.loading}
            error={correction.error}
          />
        ) : (
          <WritingCard
            text={correction.text}
            onTextChange={correction.setText}
            tone={correction.tone}
            onToneChange={correction.changeTone}
            onSubmit={correction.submit}
            loading={correction.loading}
            error={correction.error}
          />
        )}
      </main>
    </div>
  )
}

function StartTone({ tone, onTone }: { tone: Promise<Tone | null>; onTone: (tone: Tone) => void }) {
  const resolved = use(tone)
  // Once, on arrival: later tone picks are the user's.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void (resolved && onTone(resolved)), [resolved])
  return null
}
