"use client"

import Image from "next/image"
import { useState } from "react"

import { CopyButton } from "@/components/ratta/copy-button"
import { Icon } from "@/components/ratta/icon"
import { FeedbackList } from "@/components/ratta/feedback-list"
import { ProfileNudge } from "@/components/ratta/profile-nudge"
import { ResultsChat } from "@/components/ratta/results-chat"
import { TonePicker } from "@/components/ratta/tone-picker"
import { SuggestionView } from "@/components/ratta/suggestion-view"
import { TipCard } from "@/components/ratta/tip-card"
import { ViewToggle, type ViewMode } from "@/components/ratta/view-toggle"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { CorrectionResult, Tone } from "@/lib/correction/types"

type ResultsCardProps = {
  result: CorrectionResult
  /** Suggestions are still arriving: rows appear one by one, nothing is interactive yet. */
  streaming: boolean
  appliedText: string
  tone: Tone
  onToneChange: (tone: Tone) => void
  activeId: string | null
  onSelect: (id: string) => void
  onKeep: (id: string) => void
  onUndo: (id: string) => void
  onBack: () => void
  /** Back to the editor with the corrected text, to change it and correct again. */
  onEdit: () => void
  onNewText: (text: string, tone?: Tone) => void
  /** "New text": an empty editor (recoverable from a toast). */
  onStartNew: () => void
  loading: boolean
  error?: string | null
  isLoggedIn?: boolean
}

export function ResultsCard({
  result,
  streaming,
  appliedText,
  tone,
  onToneChange,
  activeId,
  onSelect,
  onKeep,
  onUndo,
  onBack,
  onEdit,
  onNewText,
  onStartNew,
  loading,
  error,
  isLoggedIn,
}: ResultsCardProps) {
  const [mode, setMode] = useState<ViewMode>("corrected")
  /** The chat line opens from "Ask for changes" (progressive disclosure). */
  const [asking, setAsking] = useState(false)
  const changes = result.suggestions.length
  const hasChanges = changes > 0
  const { notSwedish } = result
  const done = !streaming

  // Figma "02 / Your text, corrected" (331:432): heading over a rule, then
  // the text (618 wide) and, past a vertical rule, the corrections (397).
  // No cards, shadows or pills: rules and type do the separating.
  return (
    <div className="relative flex w-full max-w-[1098px] flex-col gap-[26px]">
      <DictionaryVignette />

      <header className="flex flex-col gap-[21px]">
        {/* Back to the editor with the corrected text (Keep mine choices
            included); while checking, back to the text as written. */}
        <Button
          variant="link"
          onClick={streaming ? onBack : onEdit}
          className="h-auto w-fit gap-2 p-0 text-[15px] leading-6 font-normal pointer-coarse:-my-3 pointer-coarse:py-3"
        >
          <Icon name="arrow-left" />
          Back to editor
        </Button>
        <h1 className="font-serif text-[36px] leading-[48px] font-normal tracking-[-0.03em] text-foreground sm:text-[54px] sm:leading-[74px] sm:tracking-[-0.009em]">
          {streaming ? (
            "Checking your text…"
          ) : notSwedish ? (
            "This doesn’t look like Swedish."
          ) : hasChanges ? (
            <>
              Your text, <em>corrected</em>.
            </>
          ) : (
            <>
              Your text looks <em>right</em>.
            </>
          )}
        </h1>
        <Separator className="bg-border-strong" />
      </header>

      {error && (
        <Alert variant="destructive" className="border-0 bg-transparent p-0">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-10 lg:flex-row lg:items-stretch">
        <section aria-label="Your text" className="flex min-w-0 flex-col gap-5 lg:w-[618px] lg:shrink-0">
          {hasChanges && done && <ViewToggle value={mode} onChange={setMode} />}
          {/* "ratta-text": the editor widens into this on Correct text (see withMotion). */}
          <div style={{ viewTransitionName: "ratta-text" }} className="lg:min-h-[260px]">
            <SuggestionView
              originalText={result.originalText}
              // While streaming, the text is shown as written, and each word
              // lights up softly as its suggestion arrives (F30); the corrected
              // text replaces it once every suggestion is in.
              suggestions={result.suggestions}
              mode={hasChanges && done ? mode : "corrected"}
              activeId={activeId}
              onSelect={onSelect}
              busy={streaming}
            />
          </div>
          <Separator className="bg-border-strong" />

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex items-center gap-5">
              {/* Nothing to re-tone when the text isn't Swedish. */}
              {!notSwedish && (
                <TonePicker
                  value={tone}
                  onChange={onToneChange}
                  disabled={loading}
                  isLoggedIn={isLoggedIn}
                  className="border-transparent bg-transparent pl-0 hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent"
                />
              )}
              {done && (
                <Button
                  variant="link"
                  aria-expanded={asking}
                  onClick={() => setAsking((open) => !open)}
                  className="h-auto p-0 font-semibold"
                >
                  Ask for changes
                </Button>
              )}
            </div>
            {done && (
              <div className="flex items-center gap-5">
                <Button variant="link" onClick={onStartNew} className="h-11 px-0 font-semibold">
                  New text
                </Button>
                {!notSwedish && <CopyButton text={appliedText} />}
              </div>
            )}
          </div>

          {/* Hidden rather than unmounted, so a tone change asked for here
              survives while the new correction streams in. The tone picker
              sits in the row above, so the line has none of its own. */}
          <ResultsChat
            hidden={streaming || !asking}
            focusOnShow
            tone={tone}
            onToneChange={onToneChange}
            onNewText={onNewText}
            busy={loading}
            showTone={false}
            isLoggedIn={isLoggedIn}
          />

          {/* No corrections to save when nothing changed, so no note then either. */}
          {!notSwedish && done && hasChanges && <ProfileNudge />}
        </section>

        {/* Nothing to fix: the headline says so, and the corrections column is
            left out so the text stands alone (user's call, 2026-12-06). */}
        {(streaming || notSwedish || hasChanges) && (
          <>
            <Separator orientation="vertical" className="hidden self-stretch bg-border-strong lg:block" />

            <section aria-labelledby="corrections-heading" className="flex w-full flex-col gap-[5px] lg:w-[397px] lg:shrink-0">
              <h2 id="corrections-heading" className="font-serif text-[26px] leading-[38px] font-normal text-foreground">
                {notSwedish || !hasChanges
                  ? "Corrections"
                  : `${changes} ${changes === 1 ? "correction" : "corrections"}`}
              </h2>
              {notSwedish ? (
                <NotSwedishNotice language={notSwedish.language} />
              ) : (
                <FeedbackList
                  suggestions={result.suggestions}
                  streaming={streaming}
                  activeId={activeId}
                  onSelect={onSelect}
                  onKeep={onKeep}
                  onUndo={onUndo}
                />
              )}
              {result.tip && done && <TipCard body={result.tip} />}
            </section>
          </>
        )}
      </div>
    </div>
  )
}

/** Figma "Print / dictionary vignette": top right of the page, wide screens only. */
function DictionaryVignette() {
  return (
    <Image
      src="/art/dictionary-vignette.png"
      alt=""
      aria-hidden
      width={198}
      height={132}
      className="pointer-events-none absolute -top-[17px] -right-4 max-lg:hidden"
    />
  )
}

function NotSwedishNotice({ language }: { language?: string }) {
  return (
    <Alert className="border-0 bg-transparent px-0 py-2.5 text-sm">
      <AlertTitle className="font-medium text-foreground">
        {language
          ? `This looks like ${language}.`
          : "This doesn’t look like a language Rätta can read."}
      </AlertTitle>
      <AlertDescription className="text-muted-foreground">
        Rätta corrects Swedish text. Go back, write in Swedish, and try again.
      </AlertDescription>
    </Alert>
  )
}
