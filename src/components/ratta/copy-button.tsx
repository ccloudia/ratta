"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Icon } from "@/components/ratta/icon"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** How long the button says "Copied" before going back to "Copy". */
const COPIED_MS = 2000

/**
 * Copies the corrected text. A quiet text link beside Correct text, shown
 * on hover or focus of the text column (group/text), always on touch
 * screens and while it says "Copied" (user's call, 2026-12-14).
 * After copying it says "Copied" with a check for two seconds; a failure
 * still shows a toast.
 */
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.")
    }
  }

  return (
    // Both labels share one grid cell, so the button keeps its width; they
    // cross-fade.
    <Button
      variant="ghost"
      onClick={copy}
      className={cn(
        "h-auto rounded-none p-0 text-[13px] text-muted-foreground opacity-0 transition-opacity duration-(--motion-fast) hover:bg-transparent hover:text-foreground focus-visible:opacity-100 group-hover/text:opacity-100 group-focus-within/text:opacity-100 pointer-coarse:py-2.5 pointer-coarse:opacity-100 dark:hover:bg-transparent",
        copied && "opacity-100"
      )}
    >
      <span className="grid">
        <span
          aria-hidden={copied}
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-(--motion-fast)",
            copied && "opacity-0"
          )}
        >
          <Icon name="copy" />
          Copy
        </span>
        <span
          aria-hidden={!copied}
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-(--motion-fast)",
            !copied && "opacity-0"
          )}
        >
          <Icon name="check" />
          Copied
        </span>
      </span>
      {/* Announced when it changes, so screen readers hear "Copied". */}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}
