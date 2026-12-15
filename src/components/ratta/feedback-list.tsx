"use client"

import { useEffect, useRef } from "react"

import { SuggestionActions } from "@/components/ratta/suggestion-actions"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Spinner } from "@/components/ui/spinner"
import type { Suggestion } from "@/lib/correction/types"
import { MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

type FeedbackListProps = {
  suggestions: Suggestion[]
  /** More rows may still arrive; rows can't be opened until it's done. */
  streaming?: boolean
  /** Shown but not usable (while the text is being edited). */
  disabled?: boolean
  activeId: string | null
  /** Hovered or focused, here or in the text. */
  highlightId?: string | null
  onSelect: (id: string) => void
  onHighlight?: (id: string | null) => void
  onKeep: (id: string) => void
  onUndo: (id: string) => void
}

/**
 * The corrections column (Figma "02 / Your text, corrected"): one row per
 * change, "old → new" and why, with rules between. Opening a row (here or
 * from its word in the text) reveals the example and "Keep mine".
 */
export function FeedbackList({
  suggestions,
  streaming = false,
  disabled = false,
  activeId,
  highlightId = null,
  onSelect,
  onHighlight,
  onKeep,
  onUndo,
}: FeedbackListProps) {
  const listRef = useRef<HTMLDivElement>(null)

  // When a row opens (often from a word in the text, far above it on a
  // phone), bring its explanation into view, with the rows' scroll margin
  // as breathing room (F5 in the 2026-12-06 critique).
  useEffect(() => {
    if (!activeId) return
    const timer = setTimeout(() => {
      const row = listRef.current?.querySelector<HTMLElement>(`[data-suggestion-id="${CSS.escape(activeId)}"]`)
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      row?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" })
    }, 250) // after the explanation has finished opening, so its full height counts
    return () => clearTimeout(timer)
  }, [activeId])

  // With no changes the results card leaves this column out altogether.
  if (suggestions.length === 0 && !streaming) return null

  return (
    <div ref={listRef}>
      <Accordion
        disabled={streaming || disabled}
        value={activeId ? [activeId] : []}
        // onSelect toggles, so closing the open row passes its own id back.
        onValueChange={(next) => {
          const id = (next[0] as string | undefined) ?? activeId
          if (id) onSelect(id)
        }}
      >
        {suggestions.map((suggestion, index) => (
          <FeedbackRow
            key={suggestion.id}
            suggestion={suggestion}
            // A full result arrives at once: rows follow each other 50ms apart.
            // Streamed rows (tone change) are staggered by their arrival.
            delay={streaming ? 0 : index * MOTION.stagger}
            highlighted={suggestion.id === highlightId}
            onHighlight={(on) => onHighlight?.(on ? suggestion.id : null)}
            onKeep={() => onKeep(suggestion.id)}
            onUndo={() => onUndo(suggestion.id)}
          />
        ))}
      </Accordion>
      {streaming && (
        <p role="status" className="flex items-center gap-2 py-2.5 text-sm text-muted-foreground">
          <Spinner aria-hidden className="size-3.5" />
          {suggestions.length === 0 ? "Checking your Swedish…" : "Checking for more…"}
        </p>
      )}
    </div>
  )
}

type FeedbackRowProps = {
  suggestion: Suggestion
  /** Entrance delay, for the 50ms stagger. */
  delay?: number
  highlighted?: boolean
  onHighlight?: (on: boolean) => void
  onKeep: () => void
  onUndo: () => void
}

export function FeedbackRow({ suggestion, delay = 0, highlighted = false, onHighlight, onKeep, onUndo }: FeedbackRowProps) {
  const kept = suggestion.status === "kept"
  return (
    <AccordionItem
      value={suggestion.id}
      data-suggestion-id={suggestion.id}
      // Hovering the row marks its words in the text (mouse only; a tap pins instead).
      onPointerEnter={(event) => event.pointerType === "mouse" && onHighlight?.(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onHighlight?.(false)}
      style={{ animationDelay: `${delay}ms` }}
      // Rows fade in; React keeps them (same key) when a streamed result lands.
      className="animate-in scroll-mt-6 scroll-mb-6 border-b border-border-strong duration-(--motion-default) fade-in-0 [animation-fill-mode:backwards] last:border-b-0"
    >
      <AccordionTrigger
        hideIcon
        aria-label={`${suggestion.label}: ${suggestion.original} → ${suggestion.replacement}${kept ? ", kept your version" : ""}`}
        onFocus={() => onHighlight?.(true)}
        onBlur={() => onHighlight?.(false)}
        // While rows stream in they can't be opened yet, so they don't look clickable (F12).
        // A rejected (kept) correction steps back.
        className={cn(
          "group flex-col items-start gap-1.5 rounded-none border-0 py-4 font-sans font-normal transition-opacity duration-(--motion-fast) hover:no-underline data-disabled:pointer-events-none",
          kept && "opacity-55"
        )}
      >
        <Summary suggestion={suggestion} marked={highlighted} />
        <span className="text-[15px] leading-[21px] text-foreground">{suggestion.explanation}</span>
      </AccordionTrigger>
      <AccordionContent className="flex flex-col gap-2 pb-4 [&_p:not(:last-child)]:mb-0">
        {suggestion.example && (
          <p lang="sv" className="font-serif text-[15px] leading-[22px] text-muted-foreground">
            {suggestion.example}
          </p>
        )}
        <SuggestionActions status={suggestion.status} onKeep={onKeep} onUndo={onUndo} />
      </AccordionContent>
    </AccordionItem>
  )
}

/** Longer than this, "old → new" won't fit the row; the model's short summary is used instead. */
const MAX_ARROW_LENGTH = 32

/**
 * "sedan → i": the old words struck through in grey, the new ones in
 * burgundy (Figma), built from the suggestion itself so every row has the
 * same shape. The open row's new words get the stronger lime, like the
 * word in the text. Once kept, the row shows the user's own words and "kept",
 * never struck through.
 */
function Summary({ suggestion, marked = false }: { suggestion: Suggestion; marked?: boolean }) {
  const { original, replacement, summary, status } = suggestion

  if (status === "kept") {
    return (
      <span className="text-[15px] leading-[22px] text-muted-foreground">
        <span lang="sv" className="font-semibold text-foreground">{original}</span> · kept
      </span>
    )
  }

  const fits = original.length + replacement.length + 3 <= MAX_ARROW_LENGTH
  const [from, to] = fits ? [original, replacement] : splitSummary(summary)

  return (
    <span lang="sv" className="text-[15px] leading-[22px]">
      {from !== null && (
        <span className="text-muted-foreground line-through">{from}</span>
      )}
      <span className="font-semibold text-text-correction">
        {from !== null && <span aria-hidden className="mx-2">→</span>}
        {/* The same marker stroke as its words in the text; the stronger lime when pinned. */}
        <span
          data-marked={marked}
          className={cn(
            "-mx-0.5 rounded-[2px] px-0.5 marker-stroke [--marker:var(--action-primary-hover)]",
            "group-aria-expanded:bg-size-[100%_100%] group-aria-expanded:text-text-on-action group-aria-expanded:[--marker:var(--action-primary)]"
          )}
        >
          {to}
        </span>
      </span>
    </span>
  )
}

/** The model's summary, split at its arrow when it has one. */
function splitSummary(summary: string): [string | null, string] {
  const arrow = summary.indexOf(" → ")
  return arrow === -1 ? [null, summary] : [summary.slice(0, arrow), summary.slice(arrow + 3)]
}
