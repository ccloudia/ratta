"use client"

import { useEffect, useRef } from "react"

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
 *
 * Each button replaces the other, so after a press focus moves to the new
 * one (keyboard users keep their place) and a live region says what
 * happened (F14). Taller on touch screens (F18).
 */
export function SuggestionActions({ status, onKeep, onUndo }: SuggestionActionsProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  /** Set by a press, so focus only moves after the user acted, not on first render. */
  const pressed = useRef(false)

  useEffect(() => {
    if (!pressed.current) return
    pressed.current = false
    buttonRef.current?.focus()
  }, [status])

  const press = (action: () => void) => () => {
    pressed.current = true
    action()
  }

  return (
    <div className="flex flex-wrap items-center gap-x-1 text-[13px]">
      {status === "applied" ? (
        <Button
          ref={buttonRef}
          size="sm"
          variant="ghost"
          onClick={press(onKeep)}
          className="-ml-2.5 pointer-coarse:h-10"
        >
          Keep mine
        </Button>
      ) : (
        <>
          <span className="font-medium text-foreground">Kept your version ·</span>
          <Button
            ref={buttonRef}
            size="sm"
            variant="ghost"
            onClick={press(onUndo)}
            className="-ml-1.5 pointer-coarse:h-10"
          >
            Use suggestion
          </Button>
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {status === "kept" ? "Kept your version." : "Using the suggestion."}
      </span>
    </div>
  )
}
