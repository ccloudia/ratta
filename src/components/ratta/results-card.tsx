"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

import { CopyButton } from "@/components/ratta/copy-button"
import { Icon } from "@/components/ratta/icon"
import { FeedbackList } from "@/components/ratta/feedback-list"
import { TextEditor } from "@/components/ratta/text-editor"
import { TonePicker } from "@/components/ratta/tone-picker"
import { SuggestionView } from "@/components/ratta/suggestion-view"
import { TipCard } from "@/components/ratta/tip-card"
import { ViewToggle, type ViewMode } from "@/components/ratta/view-toggle"
import { WorkingA } from "@/components/ratta/writing-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { marksIn, moveMarks, type TextMark } from "@/lib/correction/apply"
import type { CorrectionResult, Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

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
  /** Correct this text in place (edited in place), in `tone` if given. Resolves to whether it worked. */
  onNewText: (text: string, tone?: Tone) => Promise<boolean>
  loading: boolean
  error?: string | null
  isLoggedIn?: boolean
}

/** The quiet text links in the bar: Edit, New text (Copy has its own). */
const QUIET =
  "h-auto rounded-none p-0 text-[13px] text-muted-foreground hover:bg-transparent hover:text-foreground pointer-coarse:py-2.5 dark:hover:bg-transparent"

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
  /** The correction under the pointer or keyboard focus, in either column. Clicking pins (activeId). */
  const [hoverId, setHoverId] = useState<string | null>(null)
  /**
   * Editing in place (Figma "Correct / Edit in place"): the text as it now
   * reads (Keep mine choices included), where the caret starts and which words are marked.
   */
  const [editing, setEditing] = useState<{ text: string; caret: number; marks: TextMark[] } | null>(null)
  const changes = result.suggestions.length
  const hasChanges = changes > 0
  const { notSwedish } = result
  const done = !streaming
  /** Not Swedish: the text opens for editing right away, with the reason beside it ("Correct / Unrecognised input"). */
  const unrecognised = done && Boolean(notSwedish)
  const isEditing = editing !== null || unrecognised
  /** "New text": the text and the corrections are cleared, right here (user's call, 2026-12-14). */
  const [fresh, setFresh] = useState(false)
  /** The result's text and corrections are hidden: not Swedish, or a new text. */
  const blank = unrecognised || fresh
  const editText = editing?.text ?? appliedText
  /** Nothing to correct until the text differs from what's already corrected. */
  const unchanged = editText.trim() === appliedText.trim()
  /** Whether the last finished result had corrections: keeps the toggle's row while re-checking. */
  const [toggleRow, setToggleRow] = useState(false)
  if (done && toggleRow !== hasChanges) setToggleRow(hasChanges)

  function startEditing(caret: number) {
    setEditing({ text: appliedText, caret, marks: marksIn(result.originalText, result.suggestions) })
  }

  /** Correct text again from the editor: checking happens in place, then the result. */
  async function correctEdited() {
    if (!editText.trim() || unchanged || loading) return
    setEditing(null)
    setFresh(false)
    if (await onNewText(editText)) return
    // It failed: back to the editor with what was typed, ready to try again.
    setFresh(fresh)
    setEditing({ text: editText, caret: editText.length, marks: editing?.marks ?? [] })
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
        {/* The view switch sits on the headline's line, not above the text, so the text
            never moves and lines up with "Corrections" (user's call, 2026-12-14). */}
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <h1 className="font-serif text-[36px] leading-[48px] font-normal tracking-[-0.03em] text-foreground sm:text-[54px] sm:leading-[74px] sm:tracking-[-0.009em] lg:[view-transition-name:ratta-title]">
            {done && !blank && !hasChanges ? "Your text looks right." : "Your text"}
          </h1>
          {/* Kept (hidden) while editing and re-checking, so the line never rewraps. */}
          {toggleRow && (
            <div className={hasChanges && done && !isEditing ? undefined : "invisible"}>
              <ViewToggle value={mode} onChange={setMode} />
            </div>
          )}
        </div>
        <Separator className="bg-border-strong" />
      </header>

      {error && (
        <Alert variant="destructive" className="border-0 bg-transparent p-0">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-10 lg:flex-row lg:items-stretch">
        <section aria-label="Your text" className="flex min-w-0 flex-col gap-5 lg:w-[618px] lg:shrink-0">
          {/* "ratta-text": the editor widens into this on Correct text (src/lib/motion.ts). */}
          <div className="lg:min-h-[260px] lg:[view-transition-name:ratta-text]">
            {isEditing ? (
              // Esc drops the edit and shows the result again.
              <div
                className="animate-in duration-(--motion-fast) fade-in-0"
                onKeyDown={(event) => {
                  // Only when nothing was changed: Esc never throws an edit away (critique F35).
                  if (event.key === "Escape" && !loading && !fresh && unchanged) setEditing(null)
                }}
              >
                <TextEditor
                  variant="page"
                  value={editText}
                  onChange={(text) => setEditing((current) => ({
                      text,
                      caret: current?.caret ?? text.length,
                      marks: current ? moveMarks(current.marks, current.text, text) : [],
                    }))}
                  onSubmit={correctEdited}
                  disabled={loading}
                  marks={editing?.marks}
                  initialCaret={editing?.caret ?? editText.length}
                />
              </div>
            ) : (
            <>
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
                  ? (caret) => startEditing(mode === "corrected" ? caret : appliedText.length)
                  : undefined
              }
              busy={streaming}
            />
            </>
            )}
          </div>
          <Separator className="bg-border-strong" />

          {/* Same bar in every state (user's call, 2026-12-14): Correct text never moves. */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex items-center gap-5">
              {/* Nothing to re-tone when the text isn't Swedish; a new tone would drop an edit in progress. */}
              {!notSwedish && (
                <TonePicker
                  value={tone}
                  onChange={onToneChange}
                  disabled={loading || isEditing}
                  isLoggedIn={isLoggedIn}
                  className="border-transparent bg-transparent pl-0 hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent"
                />
              )}
            </div>
            {/* Phones: its own line under Tone, at the right, in every state. */}
            <div className="flex items-center gap-5 max-sm:w-full max-sm:justify-end max-sm:gap-4">
            {/* Quiet but always there; while editing, Copy takes the text as it now reads. */}
            {done && !blank && (
              // Narrow phones: words only, so the row fits.
              <div className="flex items-center gap-5 max-sm:gap-4 max-[420px]:gap-3 max-[420px]:[&_svg]:hidden">
                {/* Clicking the text edits it too; this says so (critique F2). Hidden, not removed, while editing. */}
                <Button
                  variant="ghost"
                  onClick={() => startEditing(appliedText.length)}
                  className={cn(QUIET, isEditing && "invisible")}
                >
                  <Icon name="edit" />
                  Edit
                </Button>
                {/* The next text starts here too, not only from the logo (critique F1, 2026-12-14). */}
                <Button
                  variant="ghost"
                  onClick={() => {
                    setFresh(true)
                    setEditing({ text: "", caret: 0, marks: [] })
                  }}
                  className={QUIET}
                >
                  <Icon name="plus" />
                  New text
                </Button>
                <CopyButton text={editText} />
              </div>
            )}
            <Button
              size="cta"
              onClick={correctEdited}
              disabled={!streaming && (!isEditing || !editText.trim() || unchanged)}
              aria-disabled={streaming || undefined}
              className={cn("relative", streaming && "pointer-events-none")}
            >
              {streaming && <WorkingA label="Checking…" />}
              <span className={cn(streaming && "invisible")}>Correct text</span>
            </Button>
            </div>
          </div>
        </section>

        {/* Nothing to fix: the column says so (Figma "Correct / No changes needed", 427:924). */}
        <>
            <Separator orientation="vertical" className="hidden self-stretch bg-border-strong lg:block" />

            {/* Comes in 12px from the right as the page settles. */}
            <section
              aria-labelledby="corrections-heading"
              className="flex w-full animate-enter-right flex-col gap-[5px] [animation-delay:var(--motion-fast)] lg:w-[397px] lg:shrink-0"
            >
              <h2
                id="corrections-heading"
                className={`font-serif leading-[38px] font-normal text-foreground ${done && !blank && !hasChanges ? "text-[28px]" : "text-[26px]"}`}
              >
                {streaming || blank
                  ? "Corrections"
                  : hasChanges
                    ? `${changes} ${changes === 1 ? "correction" : "corrections"}`
                    : "No changes needed"}
              </h2>
              {/* Editing: the corrections stay, read-only, under a note on how to check the changes. */}
              {isEditing && !unrecognised && (
                <p className="pt-2 pb-1 text-[15px] leading-[22px] text-muted-foreground">
                  {fresh ? "Select “Correct text” to check your text." : "Select “Correct text” to check your changes."}
                </p>
              )}
              {fresh ? null : done && !unrecognised && !hasChanges ? (
                <p role="status" className="mt-2 text-base leading-6 text-muted-foreground">
                  Well done, this was perfect.
                </p>
              ) : unrecognised ? (
                <p role="status" className="pt-2 text-[15px] leading-[22px] text-text-correction">
                  We couldn’t recognise this as Swedish. Edit the text on the left and try again.
                </p>
              ) : (
                <FeedbackList
                  suggestions={result.suggestions}
                  streaming={streaming}
                  // Keep mine / Undo would change the text under the edit.
                  disabled={isEditing}
                  activeId={activeId}
                  highlightId={hoverId}
                  onSelect={onSelect}
                  onHighlight={setHoverId}
                  onKeep={onKeep}
                  onUndo={onUndo}
                />
              )}
              {/* Where these corrections go (critique F3). */}
              {done && hasChanges && !blank && (
                <p role="note" className="pt-3 text-[13px] leading-[18px] text-muted-foreground">
                  {isLoggedIn ? (
                    <>
                      Saved to{" "}
                      <Link href="/learn" className="font-medium text-foreground underline-offset-4 hover:underline">
                        Learn
                      </Link>{" "}
                      for practice.
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
                        Log in
                      </Link>{" "}
                      to practise these later.
                    </>
                  )}
                </p>
              )}
              {result.tip && done && !blank && <TipCard body={result.tip} />}
            </section>
        </>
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
