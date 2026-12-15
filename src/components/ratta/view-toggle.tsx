"use client"

import { useLayoutEffect, useRef } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type ViewMode = "corrected" | "original"

const OPTIONS: { value: ViewMode; label: string }[] = [
  { value: "corrected", label: "Corrected" },
  // "Original" (user's call, 2026-12-15); the tone of that name became "My tone", so the word means one thing here (F15).
  { value: "original", label: "Original" },
]

/**
 * Not in Figma: switches the text between the corrected version and the
 * user's own. Two quiet text links; one burgundy underline slides to the
 * active one. Nothing around it moves.
 */
export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (mode: ViewMode) => void }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  // Place the underline under the active item (set on the element, so no re-render).
  useLayoutEffect(() => {
    const active = wrapper.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!active || !bar.current) return
    bar.current.style.width = `${active.offsetWidth}px`
    bar.current.style.transform = `translateX(${active.offsetLeft}px)`
  }, [value])

  return (
    <div ref={wrapper} className="relative w-fit select-none">
      <ToggleGroup
        aria-label="Text view"
        value={[value]}
        // Single choice that can't be cleared: ignore clicks on the active item.
        onValueChange={(next) => next[0] && onChange(next[0] as ViewMode)}
        className="h-auto gap-5 rounded-none border-0 bg-transparent p-0 text-base"
      >
        {OPTIONS.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            // Same weight in both states, so the labels never shift. Taller tap area on touch screens (F18).
            className="h-auto min-w-0 cursor-pointer rounded-none p-0 pb-[3px] text-base font-medium text-muted-foreground transition-colors duration-(--motion-fast) hover:bg-transparent hover:text-foreground aria-pressed:bg-transparent aria-pressed:text-foreground pointer-coarse:py-2.5"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span
        ref={bar}
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-px bg-text-correction transition-[transform,width] duration-(--motion-default) ease-standard"
      />
    </div>
  )
}
