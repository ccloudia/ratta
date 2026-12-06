"use client"

import { useEffect, useRef } from "react"

import { ExplanationCard } from "@/components/ratta/explanation-card"
import { Icon } from "@/components/ratta/icon"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Spinner } from "@/components/ui/spinner"
import type { Suggestion } from "@/lib/correction/types"

type FeedbackListProps = {
  suggestions: Suggestion[]
  /** More rows may still arrive; rows can't be opened until it's done. */
  streaming?: boolean
  activeId: string | null
  onSelect: (id: string) => void
  onKeep: (id: string) => void
  onUndo: (id: string) => void
}

/** The "Feedback" column: one row per change; the active row expands into its explanation. */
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

  if (suggestions.length === 0 && !streaming) {
    return (
      <p className="text-sm text-muted-foreground">
        No changes needed - well done!
      </p>
    )
  }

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
      className="animate-in scroll-mt-6 scroll-mb-32 border-border duration-300 fade-in-0 slide-in-from-bottom-1"
    >
      <AccordionTrigger
        hideIcon
        // While rows stream in they can't be opened yet, so they don't look clickable (F12).
        className="group cursor-pointer items-center gap-3 rounded-md border-0 leading-[normal] hover:no-underline data-disabled:pointer-events-none pointer-coarse:py-3.5"
      >
        <span className="flex items-center gap-2">
          <Icon name="dot" />
          <span className="text-sm leading-[normal] font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
            {suggestion.label}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <Summary suggestion={suggestion} />
        </span>
      </AccordionTrigger>
      <AccordionContent className="[&_p:not(:last-child)]:mb-0">
        <ExplanationCard suggestion={suggestion} onKeep={onKeep} onUndo={onUndo} />
      </AccordionContent>
    </AccordionItem>
  )
}

/** Longer than this, "old → new" won't fit the row; the model's short summary is used instead. */
const MAX_ARROW_LENGTH = 32

/**
 * "sedan → i": the old words in grey, the new ones dark, built from the
 * suggestion itself so every row has the same shape. Once kept, the row
 * shows the user's own words and "kept", never struck through.
 */
function Summary({ suggestion }: { suggestion: Suggestion }) {
  const { original, replacement, summary, status } = suggestion

  if (status === "kept") {
    return (
      <span className="text-[13px] leading-[normal] text-muted-foreground">
        <span lang="sv" className="font-semibold">{original}</span> · kept
      </span>
    )
  }

  const fits = original.length + replacement.length + 3 <= MAX_ARROW_LENGTH
  const [from, to] = fits ? [original, replacement] : splitSummary(summary)

  return (
    <span lang="sv" className="text-[13px] leading-[normal] font-semibold text-foreground">
      {from !== null && <span className="text-muted-foreground">{from} → </span>}
      {to}
    </span>
  )
}

/** The model's summary, split at its arrow when it has one. */
function splitSummary(summary: string): [string | null, string] {
  const arrow = summary.indexOf(" → ")
  return arrow === -1 ? [null, summary] : [summary.slice(0, arrow), summary.slice(arrow + 3)]
}
