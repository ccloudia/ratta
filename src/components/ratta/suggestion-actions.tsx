"use client"

import { Undo2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { SuggestionStatus } from "@/lib/correction/types"

type SuggestionActionsProps = {
  status: SuggestionStatus
  onKeep: () => void
  onUndo: () => void
}

/**
 * Suggestions are applied by default, so the only choice is "Keep mine".
 * After that, an undo arrow brings the suggestion back.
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
    <div className="flex items-center justify-between gap-2 text-[13px]">
      <span className="font-medium text-foreground">Kept your version</span>
      <Button
        size="icon-sm"
        variant="ghost"
        onClick={onUndo}
        aria-label="Undo, use the suggestion"
        title="Undo"
        className="text-muted-foreground"
      >
        <Undo2Icon />
      </Button>
    </div>
  )
}
