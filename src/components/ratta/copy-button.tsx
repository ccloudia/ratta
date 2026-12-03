"use client"

import { toast } from "sonner"

import { Icon } from "@/components/ratta/icon"
import { Button } from "@/components/ui/button"

/** Copies the corrected text. Icon only; it hovers lime like every ghost button. */
export function CopyButton({ text }: { text: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Copied to clipboard")
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.")
    }
  }

  return (
    <Button
      variant="ghost"
      aria-label="Copy text"
      title="Copy text"
      onClick={copy}
      className="h-7 rounded-lg py-1.5 pr-3 pl-2.5"
    >
      <Icon name="copy-16" />
    </Button>
  )
}
