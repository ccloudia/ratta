"use client"

import { Button } from "@/components/ui/button"
import type { SuggestionStatus } from "@/lib/correction/types"

type SuggestionActionsProps = {
  status: SuggestionStatus
  onKeep: () => void
  onUndo: () => void
}

/**
 * Suggestions are applied by default, so the only choice is "Keep mine".
 * After that, "Use suggestion" brings the suggestion back: a text button
 * right after "Kept your version", not a small icon at the far end (F8 in
 * the 2026-12-06 critique).
 */
export function SuggestionActions({ status, onKeep, onUndo }: SuggestionActionsProps) {
  if (status === "applied") {
    return (
      <Button size="sm" variant="ghost" onClick={onKeep} className="-ml-2.5">
        Keep mine
      </Button>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-x-1 text-[13px]">
      <span className="font-medium text-foreground">Kept your version ·</span>
      <Button size="sm" variant="ghost" onClick={onUndo} className="-ml-1.5">
        Use suggestion
      </Button>
    </div>
  )
}
