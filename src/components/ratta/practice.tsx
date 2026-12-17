"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { markMastered } from "@/app/learn/practice/actions"
import { Icon } from "@/components/ratta/icon"
import { Wordmark } from "@/components/ratta/wordmark"
import { Button, buttonVariants } from "@/components/ui/button"
import type { LibraryCard } from "@/lib/library"
import { isRightAnswer } from "@/lib/practice"
import { cn } from "@/lib/utils"

export type PracticeCard = LibraryCard & { answers: string[]; fixed: { before: string; after: string } }

/** asking → wrong (try again) or right (moves on by itself) or shown (the answer, then Next). */
type Status = "asking" | "wrong" | "right" | "shown"

/** How long a right answer stays before the next sentence comes in. */
const HOLD_MS = 850
/** The outgoing sentence's fade, before the next one mounts. */
const LEAVE_MS = 160

/** The line over the sentence (Figma: "Put “jag” and “gick” in order"). */
function promptFor(card: PracticeCard) {
  const words = card.original.trim().split(/\s+/)
  if (card.category === "word-order" && words.length === 2) return `Put “${words[0]}” and “${words[1]}” in order`
  if (card.category === "word-order") return `Put “${card.original.trim()}” in order`
  if (card.category === "spelling") return `Spell “${card.original.trim()}” the right way`
  return `You wrote “${card.original.trim()}”. What should it be?`
}

/** After a wrong answer: a nudge, not the answer. */
const HINTS: Record<string, string> = {
  "word-order": "Where does the verb go in this sentence?",
  spelling: "Look closely at the letters.",
  preposition: "Which preposition fits here?",
  gender: "Is it an en word or an ett word?",
  agreement: "Which ending matches the word it belongs to?",
  "verb-form": "Which form of the verb fits here?",
  "word-choice": "Is there a word that fits better?",
  idiom: "How would a Swede say this?",
  punctuation: "Look at the punctuation.",
}

/**
 * Idioms and word choice have no rule to point at, so the hint is the card's
 * own explanation with the answer blanked out.
 */
function hintFor(card: PracticeCard) {
  if (card.category !== "idiom" && card.category !== "word-choice") return null
  const answer = card.replacement.trim()
  if (!answer || !card.explanation) return null
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return card.explanation.replace(new RegExp(escaped, "gi"), "…")
}

/**
 * One session (Figma "Practice / 01 Word order": Write, Review, Try again):
 * each sentence with a gap where the mistake was. Right: the gap turns lime,
 * a pen tick is drawn at its corner and the next sentence comes in. Wrong: the
 * gap turns pale burgundy with a pen cross, a hint shows, and the learner tries again.
 * A right answer on the first try moves the card to Done; a miss or "Show
 * answer" brings it back next time.
 */
export function Practice({ cards }: { cards: PracticeCard[] }) {
  // Next.js keeps a page's state when you leave and come back (React Activity),
  // so a finished session would still show "Bra jobbat!". bfcacheId changes on
  // each visit by link but not on refresh (saving progress) or Back/Forward:
  // every Practise click starts a fresh session.
  const { bfcacheId } = useRouter()
  return <PracticeSession key={bfcacheId} cards={cards} />
}

function PracticeSession({ cards: sessionCards }: { cards: PracticeCard[] }) {
  // Saving progress refreshes the login cookie, and Next.js then re-renders the
  // page with the mastered cards gone. Keep the cards the session started with.
  const [cards] = useState(sessionCards)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [status, setStatus] = useState<Status>("asking")
  /** This card was answered wrong once, so it can't move to Done this session. */
  const [missed, setMissed] = useState(false)
  /** Check answer was pressed with nothing typed. */
  const [empty, setEmpty] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  /** Set at once (state lags a render), so a double click or held Enter can't skip a card. */
  const advancing = useRef(false)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
    advancing.current = false
    setLeaving(false)
  }, [])

  // A right answer moves on by itself; also when the page was left meanwhile and is shown again (Back).
  useEffect(() => {
    if (status !== "right") return
    timer.current = setTimeout(advance, HOLD_MS)
  }, [status])

  // Keyboard flow: type → Enter checks → right moves on by itself; shown → Enter on Next.
  // On touch screens the first card waits for a tap, so the keyboard doesn't cover it at once.
  useEffect(() => {
    if (status === "shown") nextButton.current?.focus()
    else if (status === "asking" && (index > 0 || !window.matchMedia("(pointer: coarse)").matches)) field.current?.focus()
  }, [status, index])

  const card = cards[index]
  const total = cards.length
  const done = !card

  function check() {
    if (leaving || (status !== "asking" && status !== "wrong")) return
    if (!answer.trim()) {
      setEmpty(true)
      field.current?.focus()
      return
    }
    if (isRightAnswer(answer, card.answers, card)) {
      setStatus("right")
      if (!missed) markMastered(card.id).catch(() => setSaveError(true))
    } else {
      setStatus("wrong")
      setMissed(true)
      // A click on Check answer swaps that button for Try again; keep typing possible.
      field.current?.focus()
    }
  }

  /** Try again: the field empties and takes focus. */
  function retry() {
    setAnswer("")
    setStatus("asking")
    field.current?.focus()
  }

  function show() {
    setEmpty(false)
    setMissed(true)
    setStatus("shown")
  }

  function advance() {
    if (advancing.current) return
    advancing.current = true
    setLeaving(true)
    timer.current = setTimeout(() => {
      setIndex((i) => i + 1)
      setAnswer("")
      setStatus("asking")
      setMissed(false)
      setLeaving(false)
      advancing.current = false
    }, LEAVE_MS)
  }

  const hint = card && (hintFor(card) ?? HINTS[card.category] ?? "Look again at the words in the gap.")
  const locked = status === "right" || status === "shown"

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-surface-paper">
      {/* The header stays put while sentences change under it. */}
      <header className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-5 px-6 pt-8 sm:grid-cols-[1fr_auto_1fr] sm:px-12">
        <Wordmark />
        {/* Done: no progress to show (user's call, 2026-12-15); the space stays so nothing shifts. */}
        <div className={cn(done && "invisible", "col-span-2 row-start-2 flex items-center gap-5 sm:col-span-1 sm:col-start-2 sm:row-start-1")}>
          <div
            role="progressbar"
            aria-label="Session progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done ? total : index + 1}
            className="h-[5px] flex-1 overflow-hidden rounded-[5px] bg-progress-track sm:w-[390px] sm:flex-none"
          >
            <div
              className="h-full rounded-[5px] bg-text-correction transition-[width] duration-300 ease-(--ease-standard)"
              style={{ width: `${total ? ((done ? total : index + 1) / total) * 100 : 0}%` }}
            />
          </div>
          <p className="text-sm leading-[19px] font-semibold whitespace-nowrap text-muted-foreground tabular-nums">
            {done ? total : index + 1} / {total}
          </p>
        </div>
        {/* Done: nothing to exit; the page's own button goes back. */}
        <Link
          href="/learn"
          className={cn(done && "invisible", "justify-self-end rounded-sm text-[15px] leading-[21px] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3 pointer-coarse:py-3")}
        >
          Exit practice
        </Link>
      </header>

      {/* The gaps shrink with the window, so the buttons stay in view without scrolling. */}
      <main className="flex flex-1 flex-col items-center px-6 pt-[min(80px,10svh)] pb-[min(64px,5svh)] text-center sm:pt-[min(164px,14svh)]">
        {done ? (
          <SessionEnd total={total} saveError={saveError} />
        ) : (
          <>
            {/* Keyed by card: each sentence rises in; the old one lifts away first. */}
            <div
              key={index}
              className={cn(
                "flex w-full max-w-[960px] flex-col items-center animate-in fade-in-0 slide-in-from-bottom-2 duration-200 ease-(--ease-standard)",
                leaving && "-translate-y-2 opacity-0 transition-[opacity,translate] duration-160 ease-(--ease-exit)"
              )}
            >
              <p
                id="practice-prompt"
                className={cn(
                  "text-[18px] leading-[25px] text-muted-foreground transition-opacity duration-200",
                  locked && "opacity-0"
                )}
              >
                {promptFor(card)}
              </p>

              <p lang="sv" className="mt-10 font-serif text-[30px] leading-[52px] text-foreground sm:mt-[min(58px,5svh)] sm:text-[44px] sm:leading-[66px]">
                {card.fixed.before}
                <span className="relative mx-1 inline-block max-w-[80vw] min-w-[2.3em] align-bottom">
                  {/* Unseen: makes the field as wide as the answer or the mistake, whichever is longer, plus a little room. */}
                  {[card.replacement, card.original].map((words, i) => (
                    <span key={i} aria-hidden className="invisible block h-0 overflow-hidden px-[calc(0.75rem+0.25em)] text-[28px] whitespace-pre sm:text-[42px]">
                      {words}
                    </span>
                  ))}
                  <input
                    ref={field}
                    lang="sv"
                    aria-label="Your answer"
                    aria-describedby="practice-prompt"
                    aria-invalid={status === "wrong" || undefined}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={status === "shown" ? card.replacement : answer}
                    readOnly={locked || leaving}
                    onChange={(event) => {
                      setAnswer(event.target.value)
                      setEmpty(false)
                      // Editing clears the error look.
                      if (status === "wrong") setStatus("asking")
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      if (status === "wrong") retry()
                      else check()
                    }}
                    className={cn(
                      "block h-[52px] w-0 min-w-full rounded-lg px-3 text-center font-serif text-[28px] text-foreground outline-none transition-colors duration-200 sm:h-[66px] sm:text-[42px]",
                      status === "asking" && "bg-neutral-100",
                      (status === "right" || status === "shown") && "bg-lime-100/70",
                      status === "wrong" && "bg-burgundy-100 text-text-correction"
                    )}
                  />
                  {/* The pen line under an open gap; gone once it's answered. */}
                  {status === "asking" && <span aria-hidden className="absolute inset-x-1.5 bottom-0 h-0.5 bg-text-correction" />}
                  {(status === "right" || status === "wrong") && <PenMark right={status === "right"} />}
                </span>
                {card.fixed.after}
              </p>

              {/* Hint after a miss; the answer's explanation after "Show answer". */}
              <div className="mt-[min(40px,5svh)] flex min-h-[52px] max-w-[620px] flex-col gap-2 sm:mt-[min(69px,6svh)]">
                {empty && (
                  <p className="text-[17px] leading-[26px] text-muted-foreground animate-in fade-in-0 duration-200">Type your answer first.</p>
                )}
                {status === "wrong" && (
                  <p className="text-[17px] leading-[26px] text-muted-foreground animate-in fade-in-0 duration-200">{hint}</p>
                )}
                {status === "shown" && (
                  <p className="text-[17px] leading-[26px] text-muted-foreground animate-in fade-in-0 duration-200">{card.explanation}</p>
                )}
              </div>
            </div>

            {/* Screen readers hear the result where sighted users see it. */}
            <p role="status" className="sr-only">
              {empty
                ? "Type your answer first."
                : status === "right"
                ? "Correct."
                : status === "wrong"
                  ? `Not quite. ${hint}`
                  : status === "shown"
                    ? `The answer is ${card.replacement}. ${card.explanation}`
                    : ""}
            </p>

            <div
              className={cn(
                "mt-[min(54px,5svh)] flex flex-col items-center gap-[25px] transition-opacity duration-200",
                (status === "right" || leaving) && "pointer-events-none opacity-0"
              )}
            >
              {status === "shown" ? (
                <Button ref={nextButton} size="cta" onClick={advance} className="h-[52px] w-[200px]">
                  {index + 1 < total ? "Next" : "Finish"}
                </Button>
              ) : status === "wrong" ? (
                <Button size="cta" onClick={retry} aria-label="Try again" className="size-[52px] rounded-full p-0">
                  <Icon name="retry" className="stroke-[1.75]" />
                </Button>
              ) : (
                <Button
                  size="cta"
                  // Lime from the start (Figma); with nothing typed it asks for an answer.
                  onClick={check}
                  tabIndex={status === "right" ? -1 : undefined}
                  className="h-[52px] w-[200px]"
                >
                  Check answer
                </Button>
              )}
              {status !== "shown" && (
                <button
                  type="button"
                  onClick={show}
                  tabIndex={status === "right" ? -1 : undefined}
                  className="rounded-sm text-[15px] leading-[21px] font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3 pointer-coarse:py-3"
                >
                  Show answer
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

/**
 * The teacher's pen mark at the gap's top-right corner: an olive tick in one
 * stroke, or a burgundy cross in two, one after the other (280ms in all). Each
 * stroke is two lines drawn together, slightly apart, so its width varies like
 * ink (about 2.5–3px). Mounted once per checked answer, so it draws once.
 */
const TICK = [["M3.6 14.6C5.6 16 7.7 18.7 9.2 21.9C11.5 15.7 16.1 8.5 23 3.8", "M3.8 14.9C5.6 16.4 7.5 18.9 9.1 21.5C11.8 15.5 16.5 8.8 22.8 4"]]
const CROSS = [
  ["M5 5.2C9.4 8.5 14.9 14.7 20.8 21.5", "M5.2 5.1C9.9 8.6 15.3 14.6 20.7 21.2"],
  ["M21.7 4.3C16.5 8 9.7 15.1 4.8 22.2", "M21.5 4.4C16.2 8.5 9.9 15.5 5 22"],
]

function PenMark({ right }: { right: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 26 26"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("pointer-events-none absolute -top-4 -right-3 size-[26px]", right ? "text-lime-800" : "text-brand")}
    >
      {(right ? TICK : CROSS).map((lines, stroke) =>
        lines.map((d) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            strokeWidth={2.5}
            strokeDasharray="1 2"
            className="animate-ink-draw"
            style={{ animationDuration: right ? "280ms" : "140ms", animationDelay: `${stroke * 140}ms` }}
          />
        ))
      )}
    </svg>
  )
}

/**
 * After the last card (Figma "Learn / Practice complete", 440:939): the
 * proofreader's tick, "Bra jobbat!" and the way back. Also straight away
 * when nothing is left to practise.
 */
function SessionEnd({ total, saveError }: { total: number; saveError: boolean }) {
  // After Finish the Next button is gone; move focus here so keyboard and
  // screen-reader users land on the result. Not on load with nothing to practise.
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (total > 0) heading.current?.focus()
  }, [total])

  return (
    <div className="flex flex-col items-center animate-in fade-in-0 slide-in-from-bottom-2 duration-200 ease-(--ease-standard) sm:-mt-[46px]">
      <Image src="/art/practice-done.png" alt="" aria-hidden width={112} height={119} className="w-[90px] sm:w-[112px]" />
      <h2
        ref={heading}
        tabIndex={-1}
        className="mt-[34px] font-serif text-[36px] leading-[48px] font-normal tracking-[-0.02em] text-foreground outline-none sm:text-[44px] sm:leading-[60px]"
      >
        {total === 0 ? "Nothing to practise" : "Bra jobbat!"}
      </h2>
      <p className="mt-[17px] max-w-[420px] text-[17px] leading-[27px] text-muted-foreground">
        {total === 0
          ? "You’re all caught up. Correct a new text to add more."
          : total === 1
            ? "You’ve practised your correction."
            : `You’ve practised all ${total} corrections.`}
      </p>
      {saveError && (
        <p className="mt-2 text-sm text-destructive">Some answers couldn’t be saved. Those cards will come back next time.</p>
      )}
      <Link href="/learn" className={cn(buttonVariants({ size: "cta" }), "mt-[61px] h-[52px] w-[200px]")}>
        Back to library
      </Link>
    </div>
  )
}
