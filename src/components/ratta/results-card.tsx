"use client"

import Image from "next/image"
import { useState } from "react"

import { CopyButton } from "@/components/ratta/copy-button"
import { FeedbackList } from "@/components/ratta/feedback-list"
import { ProfileNudge } from "@/components/ratta/profile-nudge"
import { ResultsChat } from "@/components/ratta/results-chat"
import { TextEditor } from "@/components/ratta/text-editor"
import { TonePicker } from "@/components/ratta/tone-picker"
import { SuggestionView } from "@/components/ratta/suggestion-view"
import { TipCard } from "@/components/ratta/tip-card"
import { ViewToggle, type ViewMode } from "@/components/ratta/view-toggle"
import { InkDots } from "@/components/ratta/writing-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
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
  /** Correct this text in place (an edit, or the chat's new text), in `tone` if given. */
  onNewText: (text: string, tone?: Tone) => void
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
  onNewText,
  loading,
  error,
  isLoggedIn,
}: ResultsCardProps) {
  const [mode, setMode] = useState<ViewMode>("corrected")
  /** The chat line opens from "Ask for changes" (progressive disclosure). */
  const [asking, setAsking] = useState(false)
  /** The correction under the pointer or keyboard focus, in either column. Clicking pins (activeId). */
  const [hoverId, setHoverId] = useState<string | null>(null)
  /**
   * Editing in place (Figma "Correct / Edit in place"): the text as it now
   * reads (Keep mine choices included) and where the caret starts.
   */
  const [editing, setEditing] = useState<{ text: string; caret: number } | null>(null)
  const changes = result.suggestions.length
  const hasChanges = changes > 0
  const { notSwedish } = result
  const done = !streaming
  /** Not Swedish: the text opens for editing right away, with the reason beside it ("Correct / Unrecognised input"). */
  const unrecognised = done && Boolean(notSwedish)
  const isEditing = editing !== null || unrecognised
  const editText = editing?.text ?? appliedText

  /** Correct text again from the editor: checking happens in place, then the result. */
  function correctEdited() {
    if (!editText.trim() || loading) return
    setEditing(null)
    setAsking(false)
    onNewText(editText)
  }

  // Figma "02 / Your text, corrected" (331:432): heading over a rule, then
  // the text (618 wide) and, past a vertical rule, the corrections (397).
  // No cards, shadows or pills: rules and type do the separating.
  return (
    <div className="relative flex w-full max-w-[1098px] flex-col gap-[26px]">
      <DictionaryVignette />

      {/* No way "back": the text is edited right here (user's call, 2026-12-12). */}
      <header className="flex flex-col gap-[21px]">
        {/* "ratta-title": the Write headline turns into this one. */}
        <h1 className="font-serif text-[36px] leading-[48px] font-normal tracking-[-0.03em] text-foreground sm:text-[54px] sm:leading-[74px] sm:tracking-[-0.009em] lg:[view-transition-name:ratta-title]">
          {streaming || isEditing ? (
            "Your text"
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
          {hasChanges && done && !isEditing && <ViewToggle value={mode} onChange={setMode} />}
          {/* "ratta-text": the editor widens into this on Correct text (src/lib/motion.ts). */}
          <div className="lg:min-h-[260px] lg:[view-transition-name:ratta-text]">
            {isEditing ? (
              <div className="animate-in duration-(--motion-fast) fade-in-0">
                <TextEditor
                  variant="page"
                  value={editText}
                  onChange={(text) => setEditing((current) => ({ text, caret: current?.caret ?? text.length }))}
                  onSubmit={correctEdited}
                  disabled={loading}
                  initialCaret={editing?.caret ?? editText.length}
                />
              </div>
            ) : (
            <>
            {/* Keyboard way into editing; the mouse clicks the text. */}
            {done && (
              <Button
                variant="link"
                onClick={() => setEditing({ text: appliedText, caret: appliedText.length })}
                className="sr-only h-auto p-0 focus-visible:not-sr-only focus-visible:mb-2"
              >
                Edit text
              </Button>
            )}
            <SuggestionView
              originalText={result.originalText}
              // While streaming, the text is shown as written, and each word
              // lights up softly as its suggestion arrives (F30); the corrected
              // text replaces it once every suggestion is in.
              suggestions={result.suggestions}
              mode={hasChanges && done ? mode : "corrected"}
              activeId={activeId}
              highlightId={hoverId}
              onSelect={onSelect}
              onHighlight={setHoverId}
              // The caret lands where you clicked; in "As written" the text
              // differs from what you'll edit, so it goes to the end.
              onEditAt={
                done
                  ? (caret) => setEditing({ text: appliedText, caret: mode === "corrected" ? caret : appliedText.length })
                  : undefined
              }
              busy={streaming}
            />
            </>
            )}
          </div>
          <Separator className="bg-border-strong" />

          {streaming || isEditing ? (
            // Editing and checking (Figma "Edit in place", "Checking"): just the main action.
            <div className="flex items-center justify-end">
              <Button
                size="cta"
                onClick={correctEdited}
                disabled={!streaming && !editText.trim()}
                aria-disabled={streaming || undefined}
                className={streaming ? "pointer-events-none" : undefined}
              >
                {streaming ? (
                  <>
                    Checking
                    <InkDots />
                  </>
                ) : (
                  "Correct text"
                )}
              </Button>
            </div>
          ) : (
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
                {!notSwedish && <CopyButton text={appliedText} />}
              </div>
            )}
          </div>
          )}

          {/* Opens with a height and opacity transition, then takes focus.
              Always mounted, so a tone change asked for here survives while
              the new correction streams in. The tone picker sits in the row
              above, so the line has none of its own. */}
          <div
            data-open={asking && done && !isEditing}
            inert={!(asking && done && !isEditing)}
            className="-mt-5 grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-(--motion-expand) ease-standard data-[open=true]:grid-rows-[1fr] data-[open=true]:opacity-100"
          >
            <div className="min-h-0 overflow-hidden">
              <div className="pt-5">
                <ResultsChat
                  focusOnShow={asking && done && !isEditing}
                  tone={tone}
                  onToneChange={onToneChange}
                  onNewText={onNewText}
                  busy={loading}
                  showTone={false}
                  isLoggedIn={isLoggedIn}
                />
              </div>
            </div>
          </div>

          {/* No corrections to save when nothing changed, so no note then either. */}
          {!notSwedish && done && hasChanges && !isEditing && <ProfileNudge />}
        </section>

        {/* Nothing to fix: the headline says so, and the corrections column is
            left out so the text stands alone (user's call, 2026-12-06). */}
        {(streaming || isEditing || hasChanges) && (
          <>
            <Separator orientation="vertical" className="hidden self-stretch bg-border-strong lg:block" />

            {/* Comes in 12px from the right as the page settles. */}
            <section
              aria-labelledby="corrections-heading"
              className="flex w-full animate-enter-right flex-col gap-[5px] [animation-delay:var(--motion-fast)] lg:w-[397px] lg:shrink-0"
            >
              <h2 id="corrections-heading" className="font-serif text-[26px] leading-[38px] font-normal text-foreground">
                {streaming || isEditing || !hasChanges
                  ? "Corrections"
                  : `${changes} ${changes === 1 ? "correction" : "corrections"}`}
              </h2>
              {unrecognised ? (
                <p role="status" className="pt-2 text-[15px] leading-[22px] text-text-correction">
                  We couldn’t recognise this as Swedish. Edit the text on the left and try again.
                </p>
              ) : isEditing ? (
                <p className="pt-2 text-[15px] leading-[22px] text-muted-foreground">
                  Select “Correct text” to check your changes.
                </p>
              ) : (
                <FeedbackList
                  suggestions={result.suggestions}
                  streaming={streaming}
                  activeId={activeId}
                  highlightId={hoverId}
                  onSelect={onSelect}
                  onHighlight={setHoverId}
                  onKeep={onKeep}
                  onUndo={onUndo}
                />
              )}
              {result.tip && done && !isEditing && <TipCard body={result.tip} />}
            </section>
          </>
        )}
      </div>
    </div>
  )
}

/** Figma "Print / dictionary vignette": top right of the page, wide screens only; it prints in as the page arrives. */
function DictionaryVignette() {
  return (
    <Image
      src="/art/dictionary-vignette.png"
      alt=""
      aria-hidden
      width={198}
      height={132}
      className="pointer-events-none absolute -top-[17px] -right-4 animate-ink-reveal [animation-delay:var(--motion-fast)] max-lg:hidden"
    />
  )
}
