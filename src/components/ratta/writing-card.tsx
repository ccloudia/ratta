"use client"

import { useSyncExternalStore } from "react"

import { TextEditor } from "@/components/ratta/text-editor"
import { TonePicker } from "@/components/ratta/tone-picker"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { MAX_TEXT_LENGTH, type Tone } from "@/lib/correction/types"

/** "⌘" on Apple devices, "Ctrl" elsewhere; null on the server, so nothing renders until it's known. */
function useShortcutKey(): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"),
    () => null
  )
}

type WritingCardProps = {
  text: string
  onTextChange: (text: string) => void
  tone: Tone
  onToneChange: (tone: Tone) => void
  onSubmit: () => void
  loading: boolean
  error?: string | null
  isLoggedIn?: boolean
}

export function WritingCard({
  text,
  onTextChange,
  tone,
  onToneChange,
  onSubmit,
  loading,
  error,
  isLoggedIn,
}: WritingCardProps) {
  // Only shown once the text is over the limit (F11; user's call, 2026-12-06).
  const over = text.length - MAX_TEXT_LENGTH
  const shortcutKey = useShortcutKey()

  return (
    <Card className="w-full max-w-[780px] gap-7 rounded-[28px] px-6 py-8 shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] ring-0 [--card-spacing:0px] has-data-[slot=card-footer]:pb-8 sm:px-[60px] sm:py-14 sm:has-data-[slot=card-footer]:pb-14">
      <CardHeader>
        <h1 className="text-[32px] leading-10 font-bold tracking-[-0.02em] text-foreground sm:text-[42px] sm:leading-[64px]">
          Find the right (Swedish) words
        </h1>
      </CardHeader>

      <CardContent>
        <TextEditor
          value={text}
          onChange={onTextChange}
          onSubmit={onSubmit}
          disabled={loading}
          autoFocus
        />
      </CardContent>

      {over > 0 && (
        <p aria-live="polite" className="-mt-4 text-right text-[13px] font-medium text-destructive tabular-nums">
          {over.toLocaleString("en")} {over === 1 ? "character" : "characters"} over the{" "}
          {MAX_TEXT_LENGTH.toLocaleString("en")} limit
        </p>
      )}

      {error && (
        <Alert variant="destructive" className="-mt-4 border-0 bg-transparent p-0">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <CardFooter className="justify-between gap-3 rounded-none border-t-0 bg-transparent">
        <TonePicker value={tone} onChange={onToneChange} disabled={loading} isLoggedIn={isLoggedIn} />
        <Button size="cta" onClick={onSubmit} disabled={loading || !text.trim() || over > 0}>
          {loading && <Spinner aria-hidden />}
          {loading ? "Correcting…" : "Correct text"}
          {/* The shortcut, quietly (F26); hidden on touch screens, which have no keyboard. */}
          {shortcutKey && !loading && (
            <kbd
              aria-label={`${shortcutKey === "⌘" ? "Command" : "Control"} Enter`}
              className="font-sans text-xs font-medium opacity-55 pointer-coarse:hidden"
            >
              {shortcutKey} ↵
            </kbd>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
