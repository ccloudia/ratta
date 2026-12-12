"use client"

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react"

import { practiseAgain, removeCard } from "@/app/learn/actions"
import { Icon } from "@/components/ratta/icon"

/** How long "Undo" stays before the card is really deleted. */
const UNDO_MS = 5000

const TEXT_BUTTON =
  "whitespace-nowrap rounded-sm text-xs font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:text-muted-foreground disabled:no-underline pointer-coarse:-my-3 pointer-coarse:py-3"

/**
 * A library card with its Remove and Practise again buttons. Remove hides the
 * card at once and offers Undo; the delete only happens after a few seconds,
 * or when the user leaves the page. Errors show on the card, not in a toast.
 */
export function CardFrame({ id, done, meta, children }: { id: string; done: boolean; meta: string; children: ReactNode }) {
  const [removed, setRemoved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const undoButton = useRef<HTMLButtonElement>(null)

  function commit() {
    timer.current = null
    removeCard(id).catch(() => {
      setRemoved(false)
      setError("Couldn’t remove the card. Try again.")
    })
  }

  // Leaving the page before Undo runs out still removes the card.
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

  function again() {
    setError(null)
    startTransition(async () => {
      try {
        await practiseAgain(id)
      } catch {
        setError("Couldn’t move the card. Try again.")
      }
    })
  }

  if (removed) {
    return (
      <div
        role="status"
        className="flex h-full min-h-[120px] items-center justify-center gap-3 rounded-[18px] border border-dashed border-foreground/15 px-[18px] py-4 text-sm text-muted-foreground"
      >
        Card removed.
        <button ref={undoButton} type="button" onClick={undo} className={TEXT_BUTTON + " text-sm"}>
          Undo
        </button>
      </div>
    )
  }

  return (
    <article className="flex h-full flex-col gap-2.5 rounded-[18px] border border-foreground/6 bg-card px-[18px] py-4">
      {children}
      <div className="mt-auto flex flex-col gap-1.5 pt-1">
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
        {/* Done cards: category and date on their own line, the two actions under it. */}
        {done && <p className="text-[11px] text-muted-foreground">{meta}</p>}
        <div className="flex items-center justify-between gap-3">
          {done ? (
            <button type="button" onClick={again} disabled={pending} className={TEXT_BUTTON}>
              Practise again
            </button>
          ) : (
            <p className="text-[11px] text-muted-foreground">{meta}</p>
          )}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={remove}
              aria-label="Remove card"
              title="Remove card"
              className="-m-1.5 flex rounded-sm p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-m-3 pointer-coarse:p-3"
            >
              <Icon name="trash" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
