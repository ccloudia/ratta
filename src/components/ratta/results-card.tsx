"use client"

import Image from "next/image"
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
import { marksIn, moveMarks, type TextMark } from "@/lib/correction/apply"
import type { CorrectionResult, Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

type ResultsCardProps = {
  result: CorrectionResult
  /** A new text, not corrected yet: `text`, typed right here. */
  fresh: boolean
  text: string
  onTextChange: (text: string) => void
  /** "New text": the text and the corrections are cleared, right here (user's call, 2026-12-14). */
  onStartNew: () => void
  /** Suggestions are still arriving: rows appear one by one, nothing is interactive yet. */
  streaming: boolean
  appliedText: string
  tone: Tone
  onToneChange: (tone: Tone) => void
  activeId: string | null
  onSelect: (id: string) => void
  /** Correct this text in place (edited in place), in `tone` if given. Resolves to whether it worked. */
  onNewText: (text: string, tone?: Tone) => Promise<boolean>
  loading: boolean
  error?: string | null
  isLoggedIn?: boolean
}

type Edit = { text: string; caret: number; marks: TextMark[] }

/** The quiet text link in the bar: New text (Copy has its own). */
const QUIET =
  "h-auto rounded-none p-0 text-[13px] text-muted-foreground hover:bg-transparent hover:text-foreground pointer-coarse:py-2.5 dark:hover:bg-transparent"

export function ResultsCard({
  result,
  fresh,
  text,
  onTextChange,
  onStartNew,
  streaming,
  appliedText,
  tone,
  onToneChange,
  activeId,
  onSelect,
  onNewText,
  loading,
  error,
  isLoggedIn,
}: ResultsCardProps) {
  const [mode, setMode] = useState<ViewMode>("corrected")
  /** The correction under the pointer or keyboard focus, in either column. Clicking pins (activeId). */
  const [hoverId, setHoverId] = useState<string | null>(null)
  /**
   * Editing in place (Figma "Correct / Edit in place"): the text of the open
   * tab (corrected or as written), where the
   * caret starts and which words are marked.
   */
  const [editing, setEditing] = useState<Edit | null>(null)
  /** Changes left in the tab that isn't open: switching tabs never loses them (user's call, 2026-12-15). */
  const [otherEdit, setOtherEdit] = useState<Edit | null>(null)
  /** Every change is shown and counted, typos and punctuation too, for transparency (user's call, 2026-12-16). */
  const changes = result.suggestions.length
  const hasChanges = changes > 0
  const { notSwedish } = result
  const done = !streaming
  /** Not Swedish: the text opens for editing right away, with the reason beside it ("Correct / Unrecognised input"). */
  const unrecognised = done && Boolean(notSwedish)
  const isEditing = editing !== null || unrecognised || fresh
  /** The result's text and corrections are hidden: not Swedish, or a new text. */
  const blank = unrecognised || fresh
  /** The open tab's text: what you edit (user's call, 2026-12-15). */
  const shownText = fresh ? "" : mode === "original" ? result.originalText : appliedText
  const editText = fresh ? text : (editing?.text ?? shownText)
  /** Nothing to correct until the text differs from the one shown. */
  const unchanged = editText.trim() === shownText.trim()
  /** Whether the last finished result had corrections: keeps the toggle's row while re-checking. */
  const [toggleRow, setToggleRow] = useState(false)
  if (done && toggleRow !== hasChanges) setToggleRow(hasChanges)

  function startEditing(caret: number) {
    setEditing({ text: shownText, caret, marks: marksIn(result.originalText, result.suggestions, mode === "original") })
  }

  function switchTab(next: ViewMode) {
    setOtherEdit(editing && !unchanged ? { ...editing, caret: editing.text.length } : null)
    setEditing(otherEdit)
    setMode(next)
  }

  /** Correct text again from the editor: checking happens in place, then the result. */
  async function correctEdited() {
    if (!editText.trim() || unchanged || loading) return
    setEditing(null)
    setMode("corrected")
    if (await onNewText(editText)) {
      setOtherEdit(null)
      return
    }
    // It failed: back to the editor with what was typed, ready to try again.
    setMode(mode)
    setEditing({ text: editText, caret: editText.length, marks: editing?.marks ?? [] })
  }

  // Figma "Correct / No changes needed" (540:915): the headline, then the
  // same white box as on Write (642 wide) and, 48px to its right, the
  // corrections (385); no rule between them (user's call, 2026-12-15). The bar sits in the box, as on Write.
  return (
    <div className="relative flex w-full max-w-[1075px] flex-col gap-6 px-2 sm:px-6 lg:gap-8 lg:px-0">
      <DictionaryVignette />

      {/* No way "back": the text is edited right here (user's call, 2026-12-12). */}
      <header>
        {/* "ratta-title": the Write headline turns into this one. */}
        {/* The view switch sits on the headline's line, not above the text, so the text
            never moves and lines up with "Corrections" (user's call, 2026-12-14). */}
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <h1 className="font-serif text-[36px] leading-[48px] font-normal tracking-[-0.03em] text-foreground sm:text-[51px] sm:leading-[69px] sm:tracking-normal lg:[view-transition-name:ratta-title]">
            {done && !blank && !hasChanges ? "Your text, checked." : "Your text"}
          </h1>
          {/* Stays while editing. Hidden, not removed, while re-checking, so the line never rewraps. */}
          {toggleRow && (
            <div className={hasChanges && done && !blank ? undefined : "invisible"}>
              <ViewToggle value={mode} onChange={switchTab} />
            </div>
          )}
        </div>
      </header>

      {error && (
        <Alert variant="destructive" className="border-0 bg-transparent p-0">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-10 lg:flex-row lg:gap-12">
        <section aria-label="Your text" className="flex min-w-0 flex-col gap-4 rounded-[16px] border border-border-default bg-surface-card p-5 transition-colors duration-(--motion-fast) has-[textarea:focus]:border-border-writing has-[[data-edit]:focus-visible]:outline-3 has-[[data-edit]:focus-visible]:outline-ring/50 shadow-[0px_4px_16px_0px_#2e24140a] sm:p-8 lg:w-[642px] lg:self-start lg:[view-transition-name:ratta-box]">
          {/* Clicking the text edits it (no Edit button: user's call, 2026-12-15). The Tab key
              lands on the box itself, through this unseen button; Enter starts editing. */}
          {done && !isEditing && (
            <button type="button" data-edit onClick={() => startEditing(shownText.length)} className="sr-only">
              Edit your text
            </button>
          )}
          {/* "ratta-text": the editor widens into this on Correct text (src/lib/motion.ts). */}
          {/* The empty space under a short text edits too, at its end. */}
          <div
            className={cn(
              "grow lg:min-h-[256px] lg:[view-transition-name:ratta-text]",
              done && "cursor-text",
              // A new text on phones: as tall as on Write.
              fresh && "max-lg:[&_textarea]:min-h-[196px]"
            )}
            onClick={(event) => {
              if (done && !isEditing && event.target === event.currentTarget && getSelection()?.isCollapsed !== false)
                startEditing(shownText.length)
            }}
          >
            {isEditing ? (
              // Esc drops the edit and shows the result again.
              <div
                key={fresh ? "new" : mode}
                className="animate-in duration-(--motion-fast) fade-in-0"
                onKeyDown={(event) => {
                  // Only when nothing was changed: Esc never throws an edit away (critique F35).
                  if (event.key === "Escape" && !loading && !fresh && unchanged) setEditing(null)
                }}
              >
                <TextEditor
                  variant="page"
                  value={editText}
                  onChange={fresh ? onTextChange : (text) => setEditing((current) => ({
                      text,
                      caret: current?.caret ?? text.length,
                      marks: current ? moveMarks(current.marks, current.text, text) : [],
                    }))}
                  onSubmit={correctEdited}
                  disabled={loading}
                  marks={fresh ? undefined : editing?.marks}
                  initialCaret={fresh ? editText.length : (editing?.caret ?? editText.length)}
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
              // The caret lands where you clicked.
              onEditAt={done ? startEditing : undefined}
              busy={streaming}
            />
            </>
            )}
          </div>

          {/* Same bar in every state (user's call, 2026-12-14): Correct text never moves. */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 max-sm:gap-x-2">
            <div className="flex items-center gap-5">
              {/* Nothing to re-tone when the text isn't Swedish; a new tone would drop an edit in progress. */}
              {!notSwedish && (
                <TonePicker
                  value={tone}
                  onChange={onToneChange}
                  disabled={loading || (!fresh && (isEditing || otherEdit !== null))}
                  isLoggedIn={isLoggedIn}
                  className="rounded-[8px] border-transparent bg-transparent px-2.5 hover:bg-surface-sunken data-popup-open:bg-surface-sunken max-[420px]:px-0 max-[420px]:[&>span:first-of-type]:hidden dark:bg-transparent"
                />
              )}
            </div>
            {/* Phones: Tone and Correct text on one line, as on Write; the quiet links on their own line under them. */}
            <div className="ml-auto flex items-center gap-4 max-sm:contents">
            {/* Quiet but always there; once the text is changed, Copy takes it as it now reads. */}
            {done && !blank && (
              <div className="flex items-center gap-4 max-sm:order-last max-sm:w-full">
                {/* The next text starts here too, not only from the logo (critique F1, 2026-12-14). */}
                <Button
                  variant="ghost"
                  onClick={() => {
                    setOtherEdit(null)
                    setEditing(null)
                    onStartNew()
                  }}
                  className={QUIET}
                >
                  <Icon name="plus" />
                  New text
                </Button>
                {/* The corrected text in both tabs, until you change one. */}
                <CopyButton text={unchanged ? appliedText : editText} />
              </div>
            )}
            <Button
              size="cta"
              onClick={correctEdited}
              disabled={!streaming && (!isEditing || !editText.trim() || unchanged)}
              aria-disabled={streaming || undefined}
              className={cn("relative h-[46px] rounded-[8px]! bg-clip-border px-5 font-bold", streaming && "pointer-events-none")}
            >
              {streaming && <WorkingA label="Checking…" />}
              <span className={cn(streaming && "invisible")}>Correct text</span>
            </Button>
            </div>
          </div>
        </section>

        {/* Nothing to fix: the column says so (Figma "Correct / No changes needed", 427:924). */}
        <>
            {/* Comes in 12px from the right as the page settles. */}
            <section
              aria-labelledby="corrections-heading"
              className="flex w-full animate-enter-right flex-col gap-[5px] [animation-delay:var(--motion-fast)] lg:w-[385px] lg:shrink-0 lg:pt-[31px]"
            >
              <h2
                id="corrections-heading"
                className="font-serif text-[28px] leading-[38px] font-normal text-foreground"
              >
                {streaming || blank
                  ? "Corrections"
                  : changes > 0
                    ? `${changes} ${changes === 1 ? "correction" : "corrections"}`
                    : "No changes needed"}
              </h2>
              {/* A new text: nothing here yet, so say what to do. While editing, the corrections just stay, read-only. */}
              {fresh && (
                <p className="pt-2 pb-1 text-[15px] leading-[22px] text-muted-foreground">
                  Select “Correct text” to check your text.
                </p>
              )}
              {fresh ? null : done && !unrecognised && changes === 0 ? (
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
                  disabled={isEditing}
                  activeId={activeId}
                  highlightId={hoverId}
                  onSelect={onSelect}
                  onHighlight={setHoverId}
                />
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
