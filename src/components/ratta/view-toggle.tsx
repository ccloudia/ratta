"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type ViewMode = "corrected" | "original"

const OPTIONS: { value: ViewMode; label: string }[] = [
  { value: "corrected", label: "Corrected" },
  // "As written", not "Original": "Original" is also a tone (F15).
  { value: "original", label: "As written" },
]

/** Not in Figma: switches the text between the corrected version and the user's own. Two quiet text links, no box. */
export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (mode: ViewMode) => void }) {
  return (
    <ToggleGroup
      aria-label="Text view"
      size="sm"
      value={[value]}
      // Single choice that can't be cleared: ignore clicks on the active item.
      onValueChange={(next) => next[0] && onChange(next[0] as ViewMode)}
      className="h-auto gap-4 rounded-none border-0 bg-transparent p-0 text-[13px]"
    >
      {OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          // Taller tap area on touch screens (F18), same look.
          className="h-auto min-w-0 cursor-pointer rounded-none p-0 text-[13px] font-medium text-muted-foreground decoration-text-correction underline-offset-4 hover:bg-transparent hover:text-foreground aria-pressed:bg-transparent aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:underline pointer-coarse:py-2.5"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
