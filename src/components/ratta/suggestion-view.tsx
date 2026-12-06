"use client"

import type { ReactNode } from "react"

import type { ViewMode } from "@/components/ratta/view-toggle"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toSegments } from "@/lib/correction/apply"
import type { Suggestion } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

type SuggestionViewProps = {
  originalText: string
  suggestions: Suggestion[]
  mode: ViewMode
  activeId: string | null
  onSelect: (id: string) => void
  /** Controls shown in the sheet header (view toggle, tone chip, copy). */
  toolbarStart?: ReactNode
  toolbarEnd?: ReactNode
  busy?: boolean
}

/**
 * The grey text sheet. "corrected" shows the copy-ready text, with changed
 * words underlined. "original" shows the user's own text with every
 * corrected word highlighted in lime. In both, a changed word opens its explanation on
 * click.
 */
export function SuggestionView({
  originalText,
  suggestions,
  mode,
  activeId,
  onSelect,
  toolbarStart,
  toolbarEnd,
  busy,
}: SuggestionViewProps) {
  return (
    // ui/card, restyled as the grey sheet: no ring, sheet colour, own spacing.
    <Card
      aria-busy={busy}
      className="w-full gap-4 rounded-[18px] bg-surface-sheet px-4 py-5 ring-0 [--card-spacing:0px] sm:px-6"
    >
      {toolbarStart && (
        <div className="flex items-center justify-between gap-2">
          <div>{toolbarStart}</div>
          <div className="flex items-center gap-1.5">{toolbarEnd}</div>
        </div>
      )}
      {/* Without a view switch there's no toolbar row: the end items sit beside the text. */}
      <div className="flex items-start gap-2">
        <p lang="sv" className="flex-1 text-base leading-[1.75] whitespace-pre-wrap text-foreground">
          {toSegments(originalText, suggestions).map((segment, index) =>
            segment.kind === "text" ? (
              segment.text
            ) : busy ? (
              // Streaming (F30): the word as written lights up softly as its
              // suggestion arrives. Not clickable until every suggestion is in.
              <span
                key={segment.suggestion.id ?? index}
                className="-mx-0.5 rounded-[4px] bg-accent px-0.5 animate-in duration-700 fade-in-0 motion-reduce:animate-none"
              >
                {segment.suggestion.original}
              </span>
            ) : (
              <ChangeMark
                key={segment.suggestion.id ?? index}
                suggestion={segment.suggestion}
                mode={mode}
                active={segment.suggestion.id === activeId}
                onClick={() => onSelect(segment.suggestion.id)}
              />
            )
          )}
        </p>
        {!toolbarStart && toolbarEnd && (
          <div className="-my-0.5 flex items-center gap-1.5">{toolbarEnd}</div>
        )}
      </div>
    </Card>
  )
}

type ChangeMarkProps = {
  suggestion: Suggestion
  mode: ViewMode
  active: boolean
  onClick: () => void
}

/**
 * One changed word in the text sheet; clicking it opens its explanation.
 * Original view: the user's word, highlighted in lime. Corrected view: the
 * new word with the same lime line and no fill, not even on hover,
 * so the copy-ready text stays calm. A kept suggestion ("Keep mine") shows
 * the user's word with a light dotted underline in both views. The open one
 * looks the same as the rest: the open Feedback row marks it.
 */
export function ChangeMark({ suggestion, mode, active, onClick }: ChangeMarkProps) {
  const { original, replacement, status, label } = suggestion
  const kept = status === "kept"
  const description = kept
    ? `${label}: kept “${original}”`
    : mode === "corrected"
      ? `${label}: “${replacement}”, was “${original}”`
      : `${label}: “${original}”, suggested “${replacement}”`

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      aria-label={description}
      aria-expanded={active}
      // Flows inside the paragraph like text: inline, wrapping, inheriting type.
      className={cn(
        "inline h-auto cursor-pointer rounded-[4px] border-0 p-0 align-baseline text-[length:inherit] leading-[inherit] font-normal whitespace-normal select-text active:not-aria-[haspopup]:translate-y-0",
        kept
          ? "underline decoration-muted-foreground decoration-dotted underline-offset-4 hover:bg-transparent aria-expanded:bg-transparent"
          : // -mx cancels the px, so the highlight doesn't push words apart.
            "-mx-0.5 px-0.5 underline decoration-lime-500 decoration-2 underline-offset-4",
        !kept &&
          (mode === "original"
            ? "bg-accent text-accent-foreground hover:bg-accent aria-expanded:bg-accent"
            : "text-foreground hover:bg-transparent aria-expanded:bg-transparent")
      )}
    >
      {kept || mode === "original" ? original : replacement}
    </Button>
  )
}
