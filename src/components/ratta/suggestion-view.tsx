"use client"

import type { ReactNode } from "react"

import type { ViewMode } from "@/components/ratta/view-toggle"
import { Button } from "@/components/ui/button"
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
 * The grey text sheet. "corrected" shows the copy-ready text as plain text,
 * with no marks or links. "original" shows the user's own text with every
 * corrected word highlighted in lime; those words open their explanation on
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
    <div
      aria-busy={busy}
      className="flex w-full flex-col gap-4 rounded-[18px] bg-background px-4 pt-5 pb-6 sm:px-6"
    >
      <div className="flex items-center justify-between gap-2">
        <div>{toolbarStart}</div>
        <div className="flex items-center gap-1.5">{toolbarEnd}</div>
      </div>
      <p
        lang="sv"
        className="text-base leading-[1.75] whitespace-pre-wrap text-foreground"
      >
        {toSegments(originalText, suggestions).map((segment, index) =>
          segment.kind === "text" ? (
            segment.text
          ) : mode === "corrected" ? (
            segment.suggestion.status === "kept" ? (
              segment.suggestion.original
            ) : (
              segment.suggestion.replacement
            )
          ) : (
            <ChangeMark
              key={segment.suggestion.id ?? index}
              suggestion={segment.suggestion}
              active={segment.suggestion.id === activeId}
              onClick={() => onSelect(segment.suggestion.id)}
            />
          )
        )}
      </p>
    </div>
  )
}

type ChangeMarkProps = {
  suggestion: Suggestion
  active: boolean
  onClick: () => void
}

/**
 * One corrected word in the Original view, highlighted in lime. A kept
 * suggestion ("Keep mine") gets only a light dotted underline. While its
 * explanation is open, it's outlined.
 */
export function ChangeMark({ suggestion, active, onClick }: ChangeMarkProps) {
  const { original, replacement, status, label } = suggestion
  const kept = status === "kept"
  const description = kept
    ? `${label}: kept “${original}”`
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
            "-mx-0.5 bg-accent px-0.5 text-accent-foreground underline decoration-action-primary decoration-2 underline-offset-4 hover:bg-accent aria-expanded:bg-accent",
        active && "ring-2 ring-action-primary"
      )}
    >
      {original}
    </Button>
  )
}
