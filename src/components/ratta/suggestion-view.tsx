"use client"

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
  busy?: boolean
}

/**
 * The text, set like a page (Figma "02 / Your text, corrected": Lora 30/44,
 * no sheet). "corrected" shows the copy-ready text with changed words
 * underlined in burgundy; "original" shows the user's own words with a
 * dotted burgundy line. In both, a changed word opens its explanation on
 * click, and the open one is marked in lime here and in the list.
 */
export function SuggestionView({
  originalText,
  suggestions,
  mode,
  activeId,
  onSelect,
  busy,
}: SuggestionViewProps) {
  return (
    <p
      lang="sv"
      aria-busy={busy}
      className="font-serif text-[22px] leading-[34px] whitespace-pre-wrap text-foreground sm:text-[30px] sm:leading-[44px]"
    >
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
  )
}

type ChangeMarkProps = {
  suggestion: Suggestion
  mode: ViewMode
  active: boolean
  onClick: () => void
}

/**
 * One changed word in the text; clicking it opens its explanation in the
 * list. Corrected view: the new word in burgundy, underlined (Figma).
 * Original view: the user's word with a dotted burgundy line. A kept
 * suggestion ("Keep mine") shows the user's word with a light dotted grey
 * line in both views. The open one gets a lime highlight, like its row.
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
        // -mx cancels the px, so the highlight doesn't push words apart.
        "-mx-0.5 inline h-auto cursor-pointer rounded-[2px] border-0 px-0.5 py-0 align-baseline text-[length:inherit] leading-[inherit] font-normal whitespace-normal underline underline-offset-[0.2em] select-text hover:bg-surface-highlight/60 active:not-aria-[haspopup]:translate-y-0 aria-expanded:bg-surface-highlight",
        kept
          ? "text-foreground decoration-muted-foreground decoration-dotted"
          : mode === "original"
            ? "text-foreground decoration-text-correction decoration-dotted"
            : "text-text-correction decoration-text-correction"
      )}
    >
      {kept || mode === "original" ? original : replacement}
    </Button>
  )
}
