"use client"

import Image from "next/image"
import { useSyncExternalStore } from "react"

import { TextEditor } from "@/components/ratta/text-editor"
import { TonePicker } from "@/components/ratta/tone-picker"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { MAX_TEXT_LENGTH, type Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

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
  /** First visit: the artwork prints onto the page and the words rise in. */
  intro?: boolean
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
  intro = false,
}: WritingCardProps) {
  // Only shown once the text is over the limit (F11; user's call, 2026-12-06).
  const over = text.length - MAX_TEXT_LENGTH
  const shortcutKey = useShortcutKey()

  return (
    // Figma "01 / Write — Cut paper" (322:742), laid out on its 1280 frame:
    // the sheet sits 16px from the right, the collage 585px left of it and
    // 87px higher, partly under it. Phones and tablets: the sheet alone.
    <div className="flex w-full justify-center lg:max-w-[1280px] lg:justify-end lg:pr-4">
      <div className="relative w-full max-w-[807px]">
        <CutPaperArt intro={intro} />
        <Card className="relative w-full gap-[30px] rounded-[2px] border border-black/10 bg-surface-paper px-6 py-8 ring-0 [--card-spacing:0px] has-data-[slot=card-footer]:pb-8 sm:p-[50px] sm:has-data-[slot=card-footer]:pb-[50px] lg:min-h-[582px]">
          <CardHeader className="gap-3">
            {/* Intro: headline, then 60ms later the line under it, then the editor. */}
            <h1
              className={cn(
                "font-serif text-[40px] leading-[48px] font-normal tracking-[-0.03em] text-foreground sm:text-[62px] sm:leading-[72px] lg:[view-transition-name:ratta-title]",
                intro && "animate-rise"
              )}
            >
              Sound like yourself
              <br />
              <span className="sm:text-[66px]">in Swedish.</span>
            </h1>
            <p className={cn("font-serif text-base leading-6 text-foreground", intro && "animate-rise [animation-delay:60ms]")}>
              Write naturally. Learn from every correction.
            </p>
          </CardHeader>

          {/* Figma "Swedish text editor": the writing area between two rules. */}
          {/* "ratta-text": on Correct text it widens into the corrected text. */}
          <CardContent
            className={cn(
              "flex flex-1 flex-col gap-[21px] border-y border-border-strong py-[21px] lg:[view-transition-name:ratta-text]",
              intro && "animate-rise [animation-delay:120ms]"
            )}
          >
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

          {/* 21px under the rule, as in Figma (the card's gap is 30). */}
          <CardFooter className="-mt-[9px] justify-between gap-3 rounded-none border-t-0 bg-transparent">
            {/* Figma "Tone picker": plain text on the sheet, no field box. */}
            <TonePicker
              value={tone}
              onChange={onToneChange}
              disabled={loading}
              isLoggedIn={isLoggedIn}
              className="border-transparent bg-transparent pl-0 hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent"
            />
            {/* While correcting it stays lime and says so; a second press does
                nothing (aria-disabled, and the hook ignores it). */}
            <Button
              size="cta"
              onClick={onSubmit}
              disabled={!loading && (!text.trim() || over > 0)}
              aria-disabled={loading || undefined}
              className={cn(loading && "cursor-progress")}
            >
              {loading ? (
                <>
                  Correcting
                  <InkDots />
                </>
              ) : (
                "Correct text"
              )}
              {/* The shortcut, quietly (F26); hidden on touch screens, which have no keyboard. */}
              {shortcutKey && !loading && (
                <kbd
                  aria-label={`${shortcutKey === "⌘" ? "Command" : "Control"} Enter`}
                  className="font-sans text-xs font-medium opacity-55 max-sm:hidden pointer-coarse:hidden"
                >
                  {shortcutKey} ↵
                </kbd>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

/**
 * The ellipsis of "Correcting…", after the two dots of the ä: two dots that
 * take turns, quietly. Screen readers get a plain "…".
 */
export function InkDots() {
  return (
    <span className="-ml-1 inline-flex gap-[3px] self-start pt-[15px]">
      <span aria-hidden className="size-1 rounded-full bg-current animate-ink-dot" />
      <span aria-hidden className="size-1 rounded-full bg-current animate-ink-dot [animation-delay:180ms]" />
      <span className="sr-only">…</span>
    </span>
  )
}

/**
 * Figma "Print / chartreuse ink": the cut-paper collage, masked to its paper
 * shapes, with a chartreuse ink layer darkened onto it at 85%. Intro: it
 * prints onto the page behind a sweeping mask.
 */
function CutPaperArt({ intro }: { intro: boolean }) {
  const mask = {
    maskImage: "url(/art/collage-mask.png)",
    maskSize: "100% 100%",
    maskRepeat: "no-repeat",
  }
  return (
    <div
      aria-hidden
      style={{ viewTransitionName: "ratta-print" }}
      className={cn(
        "pointer-events-none absolute top-[-87px] left-[-585px] size-[732px] max-lg:hidden",
        intro && "animate-ink-reveal"
      )}
    >
      <div className="absolute inset-0" style={mask}>
        <Image src="/art/collage.png" alt="" fill sizes="732px" loading="eager" fetchPriority="high" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-[#cedd42] opacity-85 mix-blend-darken" style={mask} />
    </div>
  )
}
