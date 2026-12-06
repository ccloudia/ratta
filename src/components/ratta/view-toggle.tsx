"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type ViewMode = "corrected" | "original"

const OPTIONS: { value: ViewMode; label: string }[] = [
  { value: "corrected", label: "Corrected" },
  // "As written", not "Original": "Original" is also a tone (F15).
  { value: "original", label: "As written" },
]

/** Not in Figma yet: switches the text sheet between the corrected text and the user's own. */
export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (mode: ViewMode) => void }) {
  return (
    <ToggleGroup
      aria-label="Text view"
      size="sm"
      value={[value]}
      // Single choice that can't be cleared: ignore clicks on the active item.
      onValueChange={(next) => next[0] && onChange(next[0] as ViewMode)}
      // Taller on touch screens so each half is easy to tap (F18).
      className="h-[26px] gap-0 rounded-md pointer-coarse:h-9 border border-foreground/15 bg-card p-0.5 text-xs font-semibold"
    >
      {OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="h-full min-w-0 cursor-pointer rounded-[6px] px-2 text-xs font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
