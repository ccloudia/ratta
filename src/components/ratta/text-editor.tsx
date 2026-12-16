"use client"

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

import { Textarea } from "@/components/ui/textarea"
import type { TextMark } from "@/lib/correction/apply"
import { cn } from "@/lib/utils"

type TextEditorProps = {
  value: string
  onChange: (value: string) => void
  /** Called on Enter (Shift + Enter is a new line). On touch screens Return is a new line; ⌘/Ctrl + Enter works everywhere. */
  onSubmit?: () => void
  placeholder?: string
  disabled?: boolean
  autoFocus?: boolean
  /** "write": the Write screen's editor, a fixed height. "page": editing in place on the results page, as tall as its text. */
  variant?: "write" | "page"
  /** Focus with the caret at this index on mount (editing starts where the text was clicked). */
  initialCaret?: number
  /** Changed words, marked behind the text as on the results page. */
  marks?: TextMark[]
}

/** Figma "White rounded editor": Lora 24/35, -1% tracking. Shared by the textarea, its measuring mirror and the corrected text, so all wrap identically. */
export const TEXT =
  "font-serif text-[20px] leading-7 tracking-[-0.01em] whitespace-pre-wrap break-words sm:text-[24px] sm:leading-[35px] md:text-[24px]"
const BOX = {
  write: "h-[196px] lg:h-[220px]", // lower since the tagline and lead went in, so the button stays above the fold
  // As tall as its text, like the corrected text it replaces, so nothing below moves (2026-12-14).
  // Height is set from the text in the layout effect below (CSS field-sizing isn't in every browser).
  page: "min-h-0 lg:min-h-[256px]",
} as const
/** Caret height for 18px type; it scales with the font size. */
const CARET_HEIGHT = 20

type CaretPosition = { top: number; left: number; height: number }

/**
 * Borderless writing area with a custom caret: the native caret can only be
 * recoloured, not thickened, so it's hidden and a lime bar is drawn at the
 * caret position instead. Only while focused; an empty box at rest shows just
 * the placeholder (Figma 545:998).
 *
 * Position is measured with a hidden mirror: the text up to the caret plus a
 * marker span, laid out with the textarea's exact width and typography.
 */
export function TextEditor({
  value,
  onChange,
  onSubmit,
  placeholder = "Start writing in Swedish…",
  disabled,
  autoFocus,
  variant = "write",
  initialCaret,
  marks = [],
}: TextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mirrorRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLSpanElement>(null)

  const [caretIndex, setCaretIndex] = useState(0)
  const [collapsed, setCollapsed] = useState(true)
  const [focused, setFocused] = useState(false)
  const [position, setPosition] = useState<CaretPosition>({ top: 0, left: 0, height: CARET_HEIGHT })
  /** Bumped on every caret move so the blink restarts (caret stays solid while typing). */
  const [moveCount, setMoveCount] = useState(0)

  const empty = value.length === 0

  const syncSelection = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    setCaretIndex(textarea.selectionEnd)
    setCollapsed(textarea.selectionStart === textarea.selectionEnd)
    setMoveCount((count) => count + 1)
  }, [])

  const measure = useCallback(() => {
    const textarea = textareaRef.current
    const mirror = mirrorRef.current
    const marker = markerRef.current
    if (!textarea || !mirror || !marker) return
    mirror.style.width = `${textarea.clientWidth}px`
    const height = Math.round((parseFloat(getComputedStyle(textarea).fontSize) / 18) * CARET_HEIGHT)
    // The marker's box is the glyph area of the line; centre the caret on it.
    setPosition({
      height,
      top: marker.offsetTop - textarea.scrollTop + (marker.offsetHeight - height) / 2,
      // At the start of a line the caret sits just left of the text, so it
      // doesn't cover the first letter (F27), typed or placeholder; nothing
      // moves on focus.
      left: marker.offsetLeft === 0 ? -5 : marker.offsetLeft - 1,
    })
  }, [])

  // autoFocus focuses before React's onFocus is attached; pick it up on mount.
  // With initialCaret, focus there (the spot that was clicked to start editing).
  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (textarea && initialCaret !== undefined) {
      textarea.focus({ preventScroll: true })
      textarea.setSelectionRange(initialCaret, initialCaret)
    }
    if (document.activeElement === textarea) setFocused(true)
    // Mount only: later caret moves are the user's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Coming back from another page: React keeps this one mounted but hidden, so
  // autoFocus doesn't run again; effects do.
  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus({ preventScroll: true })
  }, [autoFocus])

  // "page" grows with its text: as tall as the corrected text it replaces, so nothing below moves.
  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (variant !== "page" || !textarea) return
    const fit = () => {
      // Collapsing to measure can shorten the page for a moment and pull the
      // scroll up while typing near the bottom: put it back.
      const { scrollY } = window
      textarea.style.height = "0px"
      textarea.style.height = `${textarea.scrollHeight}px`
      if (window.scrollY !== scrollY) window.scrollTo({ top: scrollY })
    }
    fit()
    // Re-fit when the width changes (the text rewraps).
    let width = textarea.clientWidth
    const observer = new ResizeObserver(() => {
      if (textarea.clientWidth !== width) {
        width = textarea.clientWidth
        fit()
      }
    })
    observer.observe(textarea)
    return () => observer.disconnect()
  }, [variant, value])

  // Re-measure after every render that could move the caret.
  useLayoutEffect(measure, [measure, value, caretIndex])

  // Follow every caret move (arrow keys, clicks, programmatic), not only React's onSelect.
  useLayoutEffect(() => {
    const onSelectionChange = () => {
      if (document.activeElement === textareaRef.current) syncSelection()
    }
    document.addEventListener("selectionchange", onSelectionChange)
    return () => document.removeEventListener("selectionchange", onSelectionChange)
  }, [syncSelection])

  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    const observer = new ResizeObserver(measure)
    observer.observe(textarea)
    return () => observer.disconnect()
  }, [measure])

  const showCaret = !disabled && collapsed && focused

  return (
    <div className="relative w-full">
      {empty && (
        <div
          aria-hidden
          className={cn(TEXT, "pointer-events-none absolute inset-x-0 top-0 text-text-secondary")}
        >
          {placeholder}
        </div>
      )}

      {/* The marks: the same text, invisible, under the textarea's own. */}
      {marks.length > 0 && (
        <div aria-hidden className={cn(TEXT, "pointer-events-none absolute inset-x-0 top-0 text-transparent")}>
          {marks.map((mark, i) => (
            <Fragment key={i}>
              {value.slice(marks[i - 1]?.end ?? 0, mark.start)}
              <span
                className={cn(
                  "-mx-0.5 rounded-[4px] box-decoration-clone px-0.5",
                  // py: as tall as the line, like the marks on the results page.
                  mark.written ? "underline decoration-text-correction decoration-dotted underline-offset-[0.2em]" : "bg-surface-highlight py-[0.09em]"
                )}
              >
                {value.slice(mark.start, mark.end)}
              </span>
            </Fragment>
          ))}
          {value.slice(marks.at(-1)!.end)}
        </div>
      )}

      {/* Measuring mirror: same box and typography, never visible. */}
      <div
        ref={mirrorRef}
        aria-hidden
        className={cn(TEXT, "pointer-events-none invisible absolute top-0 left-0")}
      >
        {value.slice(0, caretIndex)}
        <span ref={markerRef}>{"​"}</span>
      </div>

      {showCaret && (
        <span
          key={moveCount}
          aria-hidden
          style={{ top: position.top, left: position.left, height: position.height }}
          className="pointer-events-none absolute w-[2px] animate-text-caret bg-action-primary motion-reduce:animate-none"
        />
      )}

      <Textarea
        ref={textareaRef}
        aria-label="Your Swedish text"
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          syncSelection()
        }}
        onSelect={syncSelection}
        onScroll={measure}
        onFocus={() => {
          setFocused(true)
          syncSelection()
        }}
        onBlur={() => setFocused(false)}
        onKeyDown={(event) => {
          // Not while an input method is still composing a word.
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
          if (event.metaKey || event.ctrlKey || !window.matchMedia("(pointer: coarse)").matches) {
            event.preventDefault()
            onSubmit?.()
          }
        }}
        disabled={disabled}
        autoFocus={autoFocus}
        spellCheck={false}
        lang="sv"
        className={cn(
          TEXT,
          // ui/textarea minus its field chrome: no border, ring or padding; only the page variant grows.
          "relative block field-sizing-fixed w-full resize-none rounded-none border-0 bg-transparent p-0 text-foreground caret-transparent shadow-none focus-visible:ring-0 disabled:cursor-text disabled:bg-transparent disabled:opacity-60 dark:bg-transparent dark:disabled:bg-transparent",
          BOX[variant]
        )}
      />
    </div>
  )
}
