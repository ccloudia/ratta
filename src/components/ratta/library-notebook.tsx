"use client"

import { useEffect, useRef, useState } from "react"

import { removeCard } from "@/app/learn/actions"
import { Icon } from "@/components/ratta/icon"

export type LibraryCorrection = {
  id: string
  /** Where `original` starts in the sentence. */
  start: number
  original: string
  replacement: string
  /** "Word order", "Spelling"…; null for an unknown category. */
  category: string | null
  explanation: string
}

export type LibrarySentence = { text: string; date: string; corrections: LibraryCorrection[] }

/** How long "Correction removed. Undo" stays before the correction is really deleted (user's call, 2026-12-17). */
const UNDO_MS = 3000

const number = (index: number) => `${String(index + 1).padStart(2, "0")}.`

/**
 * The sentences on the left; the selected one (the newest at first) shows
 * its mistakes underlined, and its corrections fill the white panel on the
 * right, styled like the writing box (user's call, 2026-12-15).
 */
export function LibraryNotebook({ sentences }: { sentences: LibrarySentence[] }) {
  const [selected, setSelected] = useState(0)
  /** Corrections removed but still undoable (they go for good after UNDO_MS). */
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set())
  const notes = useRef<HTMLElement>(null)
  const list = useRef<HTMLOListElement>(null)
  // A removal can take a sentence away; stay in range.
  const index = Math.min(selected, sentences.length - 1)
  const sentence = sentences[index]
  const left = sentence.corrections.filter((correction) => !removed.has(correction.id)).length

  function markRemoved(id: string, isRemoved: boolean) {
    setRemoved((current) => {
      const next = new Set(current)
      if (isRemoved) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function scrollTo(element: HTMLElement | null | undefined, block: ScrollLogicalPosition) {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    element?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block })
  }

  function select(next: number) {
    setSelected(next)
    // Phones: the margin is below the list, so bring it into view.
    if (!window.matchMedia("(min-width: 1024px)").matches) requestAnimationFrame(() => scrollTo(notes.current, "start"))
  }

  /** Phones: from the notes back to the sentence they belong to. */
  function backToSentences() {
    const row = list.current?.querySelector<HTMLElement>("[aria-pressed=true]")
    row?.focus({ preventScroll: true })
    scrollTo(row, "center")
  }

  return (
    <div className="flex flex-col gap-10 pt-8 lg:flex-row lg:gap-12">
      <ol ref={list} className="-mt-4 flex min-w-0 flex-col lg:flex-1">
        {sentences.map((entry, i) => {
          const active = i === index
          return (
            <li key={entry.text}>
              <button
                type="button"
                aria-pressed={active}
                aria-controls="library-notes"
                onClick={() => select(i)}
                className="group/row grid w-full cursor-pointer grid-cols-[40px_1fr_auto] rounded-sm py-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {/* Selected: the number on a slightly tilted patch of lime ink (Figma "Selected number / lime ink").
                    Hover: a paler patch, a preview of selecting. */}
                <span className="relative isolate h-fit pt-1 font-serif text-base leading-6">
                  <span
                    aria-hidden
                    className={`absolute top-1 -left-2 -z-10 h-6 w-[34px] -rotate-3 bg-action-primary transition-opacity duration-(--motion-fast) ${active ? "opacity-100" : "opacity-0 group-hover/row:opacity-40"}`}
                  />
                  <span className={active ? "font-semibold text-foreground" : "text-muted-foreground transition-colors group-hover/row:text-foreground"}>
                    {number(i)}
                  </span>
                </span>
                {/* Two lines at most; the selected one shows in full, so its mistakes are never cut off. */}
                <span
                  lang="sv"
                  className={`min-w-0 font-serif text-[19px] leading-[30px] break-words text-foreground sm:text-[21px] sm:leading-8 ${active ? "font-medium" : "line-clamp-2"}`}
                >
                  {active ? <Marked sentence={entry} /> : entry.text}
                </span>
                <span className="pt-[7px] pl-5 text-xs leading-[18px] whitespace-nowrap text-muted-foreground">{entry.date}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <section
        ref={notes}
        id="library-notes"
        aria-labelledby="library-notes-heading"
        // Desktop: stays in view beside a long list.
        className="flex scroll-mt-6 flex-col gap-5 rounded-[16px] border border-border-default bg-surface-card p-6 shadow-[0px_4px_16px_0px_#2e24140a] sm:p-7 lg:sticky lg:top-8 lg:w-[408px] lg:shrink-0 lg:self-start"
      >
        {/* Empty state once every correction here is removed; the Undo lines stay below. */}
        <div className="flex flex-col gap-2">
          <h2 id="library-notes-heading" className="font-serif text-[28px] leading-[38px] font-normal text-foreground">
            {left === 0 ? "No corrections left" : `${left} ${left === 1 ? "correction" : "corrections"}`}
          </h2>
          {left === 0 && (
            <p className="text-[15px] leading-6 text-muted-foreground">You’ve removed every correction in this sentence.</p>
          )}
        </div>
        {/* Keyed by sentence: another sentence's notes fade in. */}
        <ul key={sentence.text} className="flex animate-in flex-col gap-6 duration-(--motion-default) fade-in-0">
          {sentence.corrections.map((correction) => (
            <li key={correction.id} className="empty:hidden">
              <Note correction={correction} onRemovedChange={(isRemoved) => markRemoved(correction.id, isRemoved)} />
            </li>
          ))}
        </ul>
        {sentences.length > 1 && (
          <button
            type="button"
            onClick={backToSentences}
            className="min-h-11 w-fit cursor-pointer rounded-sm text-[15px] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
          >
            Back to sentences
          </button>
        )}
      </section>
    </div>
  )
}

/** The sentence as written, its mistakes dotted in burgundy, as in Correct's "Original". */
function Marked({ sentence: { text, corrections } }: { sentence: LibrarySentence }) {
  const parts: React.ReactNode[] = []
  let at = 0
  for (const correction of corrections) {
    const end = correction.start + correction.original.length
    // Skip one that overlaps the last, or doesn't fit the sentence.
    if (correction.start < at || text.slice(correction.start, end) !== correction.original) continue
    parts.push(text.slice(at, correction.start))
    parts.push(
      <span key={correction.id} className="underline decoration-text-correction decoration-dotted underline-offset-[0.2em]">
        {correction.original}
      </span>
    )
    at = end
  }
  parts.push(text.slice(at))
  return parts
}

/**
 * One correction in the margin (Figma "MVP notes"): its category, the change,
 * and why. Remove is faint until hover or focus (full on touch screens); it hides
 * the note at once with Undo, and deletes after a few seconds, or when the
 * user leaves the page.
 */
function Note({
  correction,
  onRemovedChange,
}: {
  correction: LibraryCorrection
  /** Tells the margin, so its heading counts what's left. */
  onRemovedChange: (removed: boolean) => void
}) {
  const [removed, setRemoved] = useState(false)
  /** Undo has run out: nothing shows while the server deletes it. */
  const [gone, setGone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const undoButton = useRef<HTMLButtonElement>(null)

  function commit() {
    timer.current = null
    setGone(true)
    removeCard(correction.id).catch(() => {
      setGone(false)
      setRemoved(false)
      onRemovedChange(false)
      setError("Couldn’t remove the correction. Try again.")
    })
  }

  // Leaving the page (or this sentence) before Undo runs out still removes it.
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current)
        commit()
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    if (removed) undoButton.current?.focus()
  }, [removed])

  function remove() {
    setError(null)
    setRemoved(true)
    onRemovedChange(true)
    timer.current = setTimeout(commit, UNDO_MS)
  }

  function undo() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setRemoved(false)
    onRemovedChange(false)
  }

  if (gone) return null

  if (removed) {
    return (
      <p role="status" className="flex min-h-[48px] items-center gap-3 text-sm text-muted-foreground">
        Correction removed.
        <button
          ref={undoButton}
          type="button"
          onClick={undo}
          className="rounded-sm font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Undo
        </button>
      </p>
    )
  }

  return (
    <article className="group/note relative flex flex-col">
      {correction.category && <p className="text-[13px] leading-[18px] text-muted-foreground">{correction.category}</p>}
      <p lang="sv" className="mt-2 flex flex-wrap items-baseline gap-x-3 pr-11 text-base leading-[22px]">
        <s className="text-muted-foreground">{correction.original}</s>
        <span aria-hidden className="text-text-correction">→</span>
        <span className="font-semibold text-text-correction">{correction.replacement}</span>
      </p>
      <p className="mt-[10px] text-[15px] leading-[22px] text-foreground">{correction.explanation}</p>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={remove}
        aria-label={`Remove correction: ${correction.original} → ${correction.replacement}`}
        title="Remove correction"
        className="absolute top-4 right-0 flex size-9 cursor-pointer items-center justify-center rounded-[6px] border border-transparent text-foreground opacity-50 outline-none group-focus-within/note:opacity-100 group-hover/note:opacity-100 focus-visible:border-neutral-700 pointer-coarse:opacity-100"
      >
        <Icon name="trash-18" />
      </button>
    </article>
  )
}
