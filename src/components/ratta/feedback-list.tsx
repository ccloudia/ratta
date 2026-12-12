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
import { cn } from "@/lib/utils"

type FeedbackListProps = {
  suggestions: Suggestion[]
  /** More rows may still arrive; rows can't be opened until it's done. */
  streaming?: boolean
  activeId: string | null
  onSelect: (id: string) => void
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
  activeId,
  onSelect,
  onKeep,
  onUndo,
}: FeedbackListProps) {
  const listRef = useRef<HTMLDivElement>(null)

  // When a row opens (often from a word in the text, far above it on a
  // phone), bring its explanation into view. The rows' scroll margin keeps
  // it clear of the sticky chat bar (F5 in the 2026-12-06 critique).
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
        disabled={streaming}
        value={activeId ? [activeId] : []}
        // onSelect toggles, so closing the open row passes its own id back.
        onValueChange={(next) => {
          const id = (next[0] as string | undefined) ?? activeId
          if (id) onSelect(id)
        }}
      >
        {suggestions.map((suggestion) => (
          <FeedbackRow
            key={suggestion.id}
            suggestion={suggestion}
            onKeep={() => onKeep(suggestion.id)}
            onUndo={() => onUndo(suggestion.id)}
          />
        ))}
      </Accordion>
      {streaming && (
        <p role="status" className="flex items-center gap-2 py-2.5 text-sm text-muted-foreground">
          <Spinner aria-hidden className="size-3.5" />
          {suggestions.length === 0 ? "Checking grammar and phrasing…" : "Checking for more…"}
        </p>
      )}
    </div>
  )
}

type FeedbackRowProps = {
  suggestion: Suggestion
  onKeep: () => void
  onUndo: () => void
}

export function FeedbackRow({ suggestion, onKeep, onUndo }: FeedbackRowProps) {
  return (
    <AccordionItem
      value={suggestion.id}
      data-suggestion-id={suggestion.id}
      // Rows fade in as they stream; React keeps them (same key) when the final result lands.
      // scroll-m: room for the sticky chat bar (about 100px) when scrolled into view.
      className="animate-in scroll-mt-6 scroll-mb-6 border-b border-border-strong duration-300 fade-in-0 slide-in-from-bottom-1 last:border-b-0"
    >
      <AccordionTrigger
        hideIcon
        aria-label={`${suggestion.label}: ${suggestion.original} → ${suggestion.replacement}`}
        // While rows stream in they can't be opened yet, so they don't look clickable (F12).
        className="group flex-col items-start gap-1.5 rounded-none border-0 py-4 font-normal hover:no-underline data-disabled:pointer-events-none"
      >
        <Summary suggestion={suggestion} />
        <span className="text-[15px] leading-[21px] text-foreground">{suggestion.explanation}</span>
      </AccordionTrigger>
      <AccordionContent className="flex flex-col gap-2 pb-4 [&_p:not(:last-child)]:mb-0">
        {suggestion.example && (
          <p lang="sv" className="font-serif text-[15px] leading-[22px] text-muted-foreground italic">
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
function Summary({ suggestion }: { suggestion: Suggestion }) {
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
        <span
          className={cn(
            "-mx-0.5 rounded-[2px] px-0.5 group-hover:underline group-hover:underline-offset-4",
            "group-aria-expanded:bg-action-primary group-aria-expanded:text-text-on-action"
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
