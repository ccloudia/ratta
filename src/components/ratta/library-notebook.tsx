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

/** How long "Undo" stays before a correction is really deleted. */
const UNDO_MS = 5000

const number = (index: number) => `${String(index + 1).padStart(2, "0")}.`

/**
 * The sentences on the left; the selected one (the newest at first) shows
 * its mistakes underlined, and its corrections fill the margin on the right.
 */
export function LibraryNotebook({ sentences }: { sentences: LibrarySentence[] }) {
  const [selected, setSelected] = useState(0)
  const notes = useRef<HTMLElement>(null)
  // A removal can take a sentence away; stay in range.
  const index = Math.min(selected, sentences.length - 1)
  const sentence = sentences[index]

  function select(next: number) {
    setSelected(next)
    // Phones: the margin is below the list, so bring it into view.
    if (!window.matchMedia("(min-width: 1024px)").matches) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      requestAnimationFrame(() => notes.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }))
    }
  }

  return (
    <div className="flex flex-col gap-10 pt-[31px] lg:flex-row lg:gap-0">
      <ol className="flex flex-col gap-[5px] lg:w-[648px] lg:shrink-0">
        {sentences.map((entry, i) => {
          const active = i === index
          return (
            <li key={entry.text}>
              <button
                type="button"
                aria-pressed={active}
                aria-controls="library-notes"
                onClick={() => select(i)}
                className="grid w-full cursor-pointer grid-cols-[40px_1fr_auto] rounded-sm pb-[26px] text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-[90px]"
              >
                {/* Selected: the number on a slightly tilted patch of lime ink (Figma "Selected number / lime ink"). */}
                <span className="relative isolate h-fit pt-1 font-serif text-base leading-6 italic">
                  {active && <span aria-hidden className="absolute top-1 -left-2 -z-10 h-6 w-[34px] -rotate-3 bg-action-primary" />}
                  <span className={active ? "font-semibold text-foreground" : "text-muted-foreground"}>{number(i)}</span>
                </span>
                <span lang="sv" className="font-serif text-[19px] leading-[30px] text-foreground sm:text-[21px] sm:leading-8">
                  {active ? <Marked sentence={entry} /> : entry.text}
                </span>
                <span className="pt-[7px] pl-5 text-xs leading-[18px] whitespace-nowrap text-muted-foreground">{entry.date}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div aria-hidden className="hidden w-px shrink-0 self-stretch bg-border-strong lg:mt-[2px] lg:mr-10 lg:ml-[41px] lg:block" />

      <section
        ref={notes}
        id="library-notes"
        aria-labelledby="library-notes-heading"
        // Desktop: stays in view beside a long list.
        className="flex scroll-mt-6 flex-col gap-[23px] lg:sticky lg:top-8 lg:-mt-1 lg:w-[374px] lg:shrink-0 lg:self-start"
      >
        <h2 id="library-notes-heading" className="grid grid-cols-[40px_1fr] font-serif text-[28px] leading-[38px] font-normal text-foreground">
          <span className="pt-2 text-base leading-6 text-text-correction italic">{number(index)}</span>
          {sentence.corrections.length} {sentence.corrections.length === 1 ? "correction" : "corrections"}
        </h2>
        {/* Keyed by sentence: another sentence's notes fade in. */}
        <ul key={sentence.text} className="flex animate-in flex-col gap-[14px] duration-(--motion-default) fade-in-0">
          {sentence.corrections.map((correction) => (
            <li key={correction.id}>
              <Note correction={correction} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/** The sentence as written, its mistakes underlined in burgundy. */
function Marked({ sentence: { text, corrections } }: { sentence: LibrarySentence }) {
  const parts: React.ReactNode[] = []
  let at = 0
  for (const correction of corrections) {
    const end = correction.start + correction.original.length
    // Skip one that overlaps the last, or doesn't fit the sentence.
    if (correction.start < at || text.slice(correction.start, end) !== correction.original) continue
    parts.push(text.slice(at, correction.start))
    parts.push(
      <span key={correction.id} className="text-text-correction underline decoration-1 underline-offset-[0.18em]">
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
 * and why. Remove shows on hover or focus (always on touch screens); it hides
 * the note at once with Undo, and deletes after a few seconds, or when the
 * user leaves the page.
 */
function Note({ correction }: { correction: LibraryCorrection }) {
  const [removed, setRemoved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const undoButton = useRef<HTMLButtonElement>(null)

  function commit() {
    timer.current = null
    removeCard(correction.id).catch(() => {
      setRemoved(false)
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
    timer.current = setTimeout(commit, UNDO_MS)
  }

  function undo() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setRemoved(false)
  }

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
    <article className="group/note relative flex min-h-[118px] flex-col">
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
        className="absolute top-4 right-0 flex size-9 cursor-pointer items-center justify-center rounded-[6px] border border-transparent text-foreground opacity-0 outline-none group-focus-within/note:opacity-100 group-hover/note:opacity-100 focus-visible:border-neutral-700 pointer-coarse:opacity-100"
      >
        <Icon name="trash-18" />
      </button>
    </article>
  )
}
