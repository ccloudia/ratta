"use client"

import { SuggestionActions } from "@/components/ratta/suggestion-actions"
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card"
import type { Suggestion } from "@/lib/correction/types"

type ExplanationCardProps = {
  suggestion: Suggestion
  onKeep: () => void
  onUndo: () => void
}

/** Why one change was made. Not in Figma yet; styled as a sibling of the Tip box. */
export function ExplanationCard({ suggestion, onKeep, onUndo }: ExplanationCardProps) {
  return (
    <Card className="gap-2 rounded-[14px] border border-border px-4 py-3.5 ring-0 [--card-spacing:0px] has-data-[slot=card-footer]:pb-3.5">
      <CardTitle lang="sv" className="font-sans text-[13px] font-semibold">
        {suggestion.status === "kept" ? (
          // The user's choice stands: no strikethrough on their own words.
          <>
            <span className="text-foreground">{suggestion.original}</span>
            <span lang="en" className="font-normal text-muted-foreground"> (kept) · suggestion: </span>
            <span className="text-muted-foreground">{suggestion.replacement}</span>
          </>
        ) : (
          <>
            <span className="text-muted-foreground line-through decoration-text-correction">
              {suggestion.original}
            </span>
            <span className="text-muted-foreground"> → </span>
            <span className="text-lime-700">{suggestion.replacement}</span>
          </>
        )}
      </CardTitle>
      <CardContent className="flex flex-col gap-2 text-[13px] leading-normal">
        <p className="text-foreground">{suggestion.explanation}</p>
        {suggestion.example && (
          <p lang="sv" className="text-muted-foreground italic">
            {suggestion.example}
          </p>
        )}
      </CardContent>
      <CardFooter className="block rounded-none border-t-0 bg-transparent pt-1">
        <SuggestionActions status={suggestion.status} onKeep={onKeep} onUndo={onUndo} />
      </CardFooter>
    </Card>
  )
}
