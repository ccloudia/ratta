"use client"

import { useState } from "react"

import { TEXT } from "@/components/ratta/text-editor"
import type { ViewMode } from "@/components/ratta/view-toggle"
import { Button } from "@/components/ui/button"
import { toSegments } from "@/lib/correction/apply"
import type { Suggestion } from "@/lib/correction/types"
import { MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

type SuggestionViewProps = {
  originalText: string
  suggestions: Suggestion[]
  mode: ViewMode
  activeId: string | null
  /** Hovered or focused, here or in the corrections column. */
  highlightId?: string | null
  onSelect: (id: string) => void
  onHighlight?: (id: string | null) => void
  /**
   * Clicking the text outside a changed word starts editing in place
   * (Figma "Correct / Result" → "Edit in place"), with the caret at the
   * clicked spot: its index in the text as shown.
   */
  onEditAt?: (caret: number) => void
  busy?: boolean
}

/**
 * The text, set exactly as in the editor (Figma 540:915). "corrected" shows the copy-ready text with changed words
 * highlighted in lime, the same lime they light up in while checking (user's
 * call, 2026-12-12); "original" shows the user's own words with a dotted
 * burgundy line. In both, a changed word opens its explanation on click,
 * and the open one turns a stronger lime, here and in the list.
 */
export function SuggestionView({
  originalText,
  suggestions,
  mode,
  activeId,
  highlightId = null,
  onSelect,
  onHighlight,
  onEditAt,
  busy,
}: SuggestionViewProps) {
  /** The tabs were used: the corrections have been seen, so their strokes don't draw again until the next check. */
  const [shownMode, setShownMode] = useState(mode)
  const [seen, setSeen] = useState(false)
  if (mode !== shownMode) {
    setShownMode(mode)
    setSeen(true)
  }
  if (busy && seen) setSeen(false)

  return (
    // Keyed by view: switching Corrected / Original cross-fades the text.
    <p
      key={mode}
      lang="sv"
      aria-busy={busy}
      onClick={(event) => {
        // Words open their explanation; everywhere else edits.
        if (!onEditAt || (event.target as Element).closest("[role=button]")) return
        onEditAt(caretIndexAt(event.currentTarget, event.clientX, event.clientY))
      }}
      className={cn(TEXT, onEditAt && "cursor-text", "animate-in text-foreground duration-(--motion-default) fade-in-0")}
    >
      {toSegments(originalText, suggestions).map((segment, index) =>
        segment.kind === "text" ? (
          segment.text
        ) : busy ? (
          // Streaming (F30): a soft marker stroke draws under the word as written as
          // its suggestion arrives. Not clickable until every suggestion is in.
          <span
            key={segment.suggestion.id ?? index}
            data-marked
            className="-mx-0.5 animate-marker-in rounded-[4px] px-0.5 marker-stroke [--marker:var(--surface-highlight)]"
          >
            {segment.suggestion.original}
          </span>
        ) : (
          <ChangeMark
            key={segment.suggestion.id ?? index}
            suggestion={segment.suggestion}
            mode={mode}
            // In reading order, 50ms apart; a long list doesn't keep anyone waiting.
            arriveDelay={seen ? undefined : 150 + Math.min(suggestions.indexOf(segment.suggestion), 8) * MOTION.stagger}
            active={segment.suggestion.id === activeId}
            highlighted={segment.suggestion.id === highlightId}
            onClick={() => onSelect(segment.suggestion.id)}
            onHighlight={(on) => onHighlight?.(on ? segment.suggestion.id : null)}
          />
        )
      )}
    </p>
  )
}

/** Where a click landed, as a character index into the paragraph's text (its end if unknown). */
function caretIndexAt(paragraph: HTMLElement, x: number, y: number): number {
  let node: Node | null = null
  let offset = 0
  if (document.caretPositionFromPoint) {
    const position = document.caretPositionFromPoint(x, y)
    node = position?.offsetNode ?? null
    offset = position?.offset ?? 0
  } else if (document.caretRangeFromPoint) {
    const range = document.caretRangeFromPoint(x, y)
    node = range?.startContainer ?? null
    offset = range?.startOffset ?? 0
  }
  const length = paragraph.textContent?.length ?? 0
  if (!node || !paragraph.contains(node)) return length
  const range = document.createRange()
  range.setStart(paragraph, 0)
  range.setEnd(node, offset)
  return range.toString().length
}

type ChangeMarkProps = {
  suggestion: Suggestion
  mode: ViewMode
  /** Draws the stroke once as the correction arrives, after this many ms; left out: no stroke. */
  arriveDelay?: number
  active: boolean
  highlighted?: boolean
  onClick: () => void
  onHighlight?: (on: boolean) => void
}

/**
 * One changed word in the text; clicking it opens its explanation in the
 * list. Corrected view: the new word on a lime highlight. Original view:
 * the user's word with a dotted burgundy line.
 * Hovering or focusing it (or its row) draws a marker stroke over it, left
 * to right; the open (pinned) one keeps the stronger lime, like its row.
 * Mouse only for hover: on touch, a tap pins it instead.
 */
export function ChangeMark({ suggestion, mode, arriveDelay, active, highlighted = false, onClick, onHighlight }: ChangeMarkProps) {
  const { original, replacement, label } = suggestion
  const description =
    mode === "corrected"
      ? `${label}: “${replacement}”, was “${original}”`
      : `${label}: “${original}”, suggested “${replacement}”`

  return (
    <Button
      variant="ghost"
      // A real <button> can't break across lines, which left a full stop alone on the next one.
      render={<span />}
      nativeButton={false}
      onClick={onClick}
      aria-label={description}
      aria-expanded={active}
      data-marked={highlighted}
      onPointerEnter={(event) => event.pointerType === "mouse" && onHighlight?.(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onHighlight?.(false)}
      onFocus={() => onHighlight?.(true)}
      onBlur={() => onHighlight?.(false)}
      style={{ animationDelay: `${arriveDelay ?? 0}ms` }}
      // Flows inside the paragraph like text: inline, wrapping, inheriting type.
      className={cn(
        // -mx cancels the px, so the highlight doesn't push words apart.
        "-mx-0.5 inline h-auto cursor-pointer rounded-[4px] border-0 box-decoration-clone px-0.5 py-[0.09em] align-baseline text-[length:inherit] leading-[inherit] font-normal whitespace-normal text-foreground select-text marker-stroke active:not-aria-[haspopup]:translate-y-0 aria-expanded:[--marker:var(--action-primary)]",
        mode === "original"
          ? "underline decoration-text-correction decoration-dotted underline-offset-[0.2em] [--marker:var(--surface-highlight)] hover:bg-transparent aria-expanded:bg-transparent"
          : "bg-surface-highlight [--marker:var(--action-primary-hover)] hover:bg-surface-highlight aria-expanded:bg-surface-highlight",
        mode === "corrected" && arriveDelay !== undefined && "animate-marker-arrive"
      )}
    >
      {mode === "original" ? original : replacement}
    </Button>
  )
}
