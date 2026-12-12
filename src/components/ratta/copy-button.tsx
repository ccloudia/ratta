"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Icon } from "@/components/ratta/icon"
import { Button } from "@/components/ui/button"

/** How long the button says "Copied" before going back to "Copy". */
const COPIED_MS = 2000

/**
 * Copies the corrected text: the last step of the whole flow, so it's the
 * primary button (Figma "Copy text"). After copying it says "Copied" with a
 * check for two seconds; a failure still shows a toast.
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
    <Button size="cta" onClick={copy} className="min-w-[115px] px-5">
      {copied && <Icon name="check-16" />}
      {/* Announced when it changes, so screen readers hear "Copied". */}
      <span aria-live="polite">{copied ? "Copied" : "Copy text"}</span>
    </Button>
  )
}
