"use client"

import { useCallback, useLayoutEffect, useRef, useState } from "react"

import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type TextEditorProps = {
  value: string
  onChange: (value: string) => void
  /** Called on ⌘/Ctrl + Enter. */
  onSubmit?: () => void
  placeholder?: string
  disabled?: boolean
  autoFocus?: boolean
}

/* Shared by the textarea and its measuring mirror so both wrap identically. */
/* Figma "Cut paper": Lora 18, -1% tracking. */
const TEXT = "font-serif text-lg leading-7 tracking-[-0.01em] whitespace-pre-wrap break-words"
const CARET_HEIGHT = 20

type CaretPosition = { top: number; left: number }

/**
 * Borderless writing area with a custom caret: the native caret can only be
 * recoloured, not thickened, so it's hidden and a lime bar is drawn at the
 * caret position instead. The same bar is the "ready for text" marker in
 * front of the placeholder when the box is empty.
 *
 * Position is measured with a hidden mirror: the text up to the caret plus a
 * marker span, laid out with the textarea's exact width and typography.
 */
export function TextEditor({
  value,
  onChange,
  onSubmit,
  placeholder = "Write or paste your Swedish text here…",
  disabled,
  autoFocus,
}: TextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mirrorRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLSpanElement>(null)

  const [caretIndex, setCaretIndex] = useState(0)
  const [collapsed, setCollapsed] = useState(true)
  const [focused, setFocused] = useState(false)
  const [position, setPosition] = useState<CaretPosition>({ top: 0, left: 0 })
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
    // The marker's box is the glyph area of the line; centre the caret on it.
    setPosition({
      top: marker.offsetTop - textarea.scrollTop + (marker.offsetHeight - CARET_HEIGHT) / 2,
      // At the start of a line the caret sits just left of the text, so it
      // doesn't cover the first letter (F27). An empty box keeps it at 0, in
      // front of the placeholder's indent.
      left: marker.offsetLeft === 0 ? (textarea.value ? -5 : 0) : marker.offsetLeft - 1,
    })
  }, [])

  // autoFocus focuses before React's onFocus is attached; pick it up on mount.
  useLayoutEffect(() => {
    if (document.activeElement === textareaRef.current) setFocused(true)
  }, [])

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

  const showCaret = !disabled && collapsed && (focused || empty)

  return (
    <div className="relative w-full">
      {empty && (
        <div
          aria-hidden
          className={cn(TEXT, "pointer-events-none absolute inset-x-0 top-0 pl-2 text-text-secondary")}
        >
          {placeholder}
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
          style={{ top: position.top, left: position.left, height: CARET_HEIGHT }}
          className={cn(
            "pointer-events-none absolute w-[2px] bg-action-primary",
            // Blinks only while you can type; otherwise a dim, still "ready" marker (F27).
            focused ? "animate-text-caret motion-reduce:animate-none" : "opacity-40"
          )}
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
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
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
          // ui/textarea minus its field chrome: no border, ring, padding or auto-grow.
          "block field-sizing-fixed h-[163px] min-h-[150px] w-full resize-none rounded-none border-0 bg-transparent p-0 text-foreground caret-transparent shadow-none focus-visible:ring-0 disabled:cursor-text disabled:bg-transparent disabled:opacity-60 md:text-lg dark:bg-transparent dark:disabled:bg-transparent"
        )}
      />
    </div>
  )
}
