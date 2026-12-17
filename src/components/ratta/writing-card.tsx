"use client"

import Image from "next/image"

import { Icon } from "@/components/ratta/icon"
import { TextEditor } from "@/components/ratta/text-editor"
import { TonePicker } from "@/components/ratta/tone-picker"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { MAX_TEXT_LENGTH, type Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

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

  return (
    // Figma "01 / Write — White rounded editor" (536:960), laid out on its 1280
    // frame: the words and editor sit 16px from the right, the collage runs up
    // to their left edge. Phones and tablets: no collage.
    <div data-welcome className="flex w-full justify-center lg:max-w-[1280px] lg:justify-end lg:pr-4">
      <div className="relative w-full max-w-[860px] lg:max-w-[min(860px,67.2vw)]">
        <CutPaperArt intro={intro} />
        <div className="relative flex flex-col gap-[30px] px-2 sm:px-6 lg:p-[50px]">
          {/* Intro: headline and tagline, then 60ms later the editor. */}
          <div className={cn("flex flex-col", intro && "animate-rise")}>
            <h1 className="font-serif text-[36px] leading-[46px] font-normal tracking-[-0.03em] text-foreground sm:text-[56px] sm:leading-[72px] lg:[view-transition-name:ratta-title]">
              Sound like yourself
              <br />
              in Swedish.
            </h1>
            {/* The one italic on the site (user's call, 2026-12-16). */}
            <p className="mt-1 font-serif text-[26px] leading-[34px] tracking-[-0.02em] text-brand italic sm:text-[34px] sm:leading-[44px]">
              {/* Marked once the collage has printed in, like a correction (user's call, 2026-12-17). */}
              <span
                data-marked
                className={cn(
                  "-mx-1 rounded-[4px] px-1 marker-stroke [--marker:var(--surface-highlight)]",
                  intro && "animate-marker-arrive [animation-delay:600ms]"
                )}
              >
                One mistake at a time.
              </span>
            </p>
          </div>

          {/* Figma "Swedish text editor": the writing area, then the actions. "ratta-box": it becomes the box on the results page. */}
          <div
            className={cn(
              "flex flex-col gap-4 rounded-[16px] border border-border-default bg-surface-card p-5 transition-colors duration-(--motion-fast) has-[textarea:focus]:border-border-writing shadow-[0px_4px_16px_0px_#2e24140a] sm:p-8 lg:[view-transition-name:ratta-box]",
              intro && "animate-rise [animation-delay:60ms]"
            )}
          >
            {/* "ratta-text": on Correct text it widens into the corrected text. */}
            <div className="lg:[view-transition-name:ratta-text]">
              <TextEditor
                value={text}
                onChange={onTextChange}
                onSubmit={onSubmit}
                disabled={loading}
                autoFocus
              />
            </div>

            {over > 0 && (
              <p aria-live="polite" className="text-right text-[13px] font-medium text-destructive tabular-nums">
                {over.toLocaleString("en")} {over === 1 ? "character" : "characters"} over the{" "}
                {MAX_TEXT_LENGTH.toLocaleString("en")} limit
              </p>
            )}

            {error && (
              <Alert variant="destructive" className="border-0 bg-transparent p-0">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex items-center justify-between gap-2">
              {/* Figma "Tone picker": plain text, grey behind it on hover and while open. Narrow phones drop "Tone:" so the row fits. */}
              <TonePicker
                value={tone}
                onChange={onToneChange}
                disabled={loading}
                isLoggedIn={isLoggedIn}
                className="rounded-[8px] border-transparent bg-transparent px-2.5 hover:bg-surface-sunken data-popup-open:bg-surface-sunken max-[420px]:px-0 max-[420px]:[&>span:first-of-type]:hidden dark:bg-transparent"
              />
              {/* While correcting it stays lime and shows the working ä; a second press does
                  nothing (aria-disabled, and the hook ignores it). */}
              <Button
                size="cta"
                onClick={onSubmit}
                disabled={!loading && (!text.trim() || over > 0)}
                aria-disabled={loading || undefined}
                className={cn("relative h-[46px] gap-3 rounded-[8px]! bg-clip-border font-bold sm:px-7", loading && "cursor-progress")}
              >
                {loading && <WorkingA label="Correcting…" />}
                <span className={cn(loading && "invisible")}>Correct text</span>
                {/* The shortcut, quietly (F26); hidden on touch screens, which have no keyboard. */}
                <kbd
                  aria-label="Enter"
                  className={cn("opacity-80 max-sm:hidden pointer-coarse:hidden", loading && "invisible")}
                >
                  <Icon name="enter" />
                </kbd>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * The button while it works: Rätta's ä in place of the label, its two dots
 * hopping in turn (user's call, 2026-12-15). It sits over the hidden label, so
 * the button keeps its size. Like the Wordmark, the letter is laid out three
 * times in the same place, each copy clipped to its part. Screen readers get
 * the words, and so does everyone with reduced motion, where the ä would stand still.
 */
export function WorkingA({ label }: { label: string }) {
  const dot = "absolute inset-0 animate-ink-dot"
  return (
    <span className="absolute inset-0 grid place-items-center">
      <span className="motion-safe:sr-only">{label}</span>
      <span aria-hidden className="motion-reduce:hidden relative top-px font-logo text-[26px] leading-none font-extrabold">
        <span className="block [clip-path:inset(6.5px_-4px_-4px_-4px)]">ä</span>
        <span className={cn(dot, "[clip-path:inset(-6px_50%_calc(100%-6.5px)_-4px)]")}>ä</span>
        <span className={cn(dot, "[animation-delay:140ms] [clip-path:inset(-6px_-4px_calc(100%-6.5px)_50%)]")}>ä</span>
      </span>
    </span>
  )
}

/**
 * The cut-paper collage (Figma "image 11"), 656 square, cut off straight where
 * the words and editor begin. Its cut right edge ends level with the bottom of the
 * editor: the art stops 58px above the image's foot, the column has 50px of padding. Intro: it prints onto the page behind a sweeping mask.
 */
function CutPaperArt({ intro }: { intro: boolean }) {
  return (
    <div
      aria-hidden
      style={{ viewTransitionName: "ratta-print" }}
      className={cn(
        "pointer-events-none absolute bottom-[-8px] left-[-523px] h-[656px] w-[523px] overflow-clip max-lg:hidden",
        intro && "animate-ink-reveal"
      )}
    >
      <Image src="/art/collage.png" alt="" width={656} height={656} loading="eager" fetchPriority="high" className="max-w-none" />
    </div>
  )
}
