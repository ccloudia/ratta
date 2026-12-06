"use client"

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

/** The "Feedback" column: one row per change; the active row expands into its explanation. */
export function FeedbackList({
  suggestions,
  streaming = false,
  activeId,
  onSelect,
  onKeep,
  onUndo,
}: FeedbackListProps) {
  if (suggestions.length === 0 && !streaming) {
    return (
      <p className="py-2.5 text-sm text-muted-foreground">
        No changes needed. This already sounds natural.
      </p>
    )
  }

  return (
    <div>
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
      // Rows fade in as they stream; React keeps them (same key) when the final result lands.
      className="animate-in border-border duration-300 fade-in-0 slide-in-from-bottom-1"
    >
      <AccordionTrigger
        hideIcon
        className="group cursor-pointer items-center gap-3 rounded-none border-0 leading-[normal] hover:no-underline"
      >
        <span className="flex items-center gap-2">
          <Icon name="dot" />
          <span className="text-sm leading-[normal] font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
            {suggestion.label}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <Summary summary={suggestion.summary} kept={suggestion.status === "kept"} />
        </span>
      </AccordionTrigger>
      <AccordionContent className="[&_p:not(:last-child)]:mb-0">
        <ExplanationCard suggestion={suggestion} onKeep={onKeep} onUndo={onUndo} />
      </AccordionContent>
    </AccordionItem>
  )
}

/** "sedan → i": the old word in grey, the new one dark. Struck through once kept. */
function Summary({ summary, kept }: { summary: string; kept: boolean }) {
  const arrow = summary.indexOf(" → ")
  return (
    <span
      lang="sv"
      className={cn(
        "text-[13px] leading-[normal] font-semibold text-foreground",
        kept && "text-muted-foreground line-through"
      )}
    >
      {arrow === -1 ? (
        summary
      ) : (
        <>
          <span className="text-muted-foreground">{summary.slice(0, arrow)}</span>
          {summary.slice(arrow)}
        </>
      )}
    </span>
  )
}
