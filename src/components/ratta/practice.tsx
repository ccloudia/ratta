"use client"

import Link from "next/link"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { markMastered } from "@/app/learn/practice/actions"
import { Icon } from "@/components/ratta/icon"
import { PaperCorrection } from "@/components/ratta/paper-correction"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { SUGGESTION_CATEGORIES } from "@/lib/correction/types"
import type { LibraryCard } from "@/lib/library"
import { isRightAnswer, MISTAKE } from "@/lib/practice"
import { cn } from "@/lib/utils"

export type PracticeCard = LibraryCard & { answers: string[]; fixed: { before: string; after: string } }

type Status = "asking" | "right" | "shown"

/** Below `sm`: retyping a whole sentence on a phone is slow, so phones ask for the marked words only (user's call, 2026-12-09). */
const PHONE = "(max-width: 639px)"

function useIsPhone() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(PHONE)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(PHONE).matches,
    () => false
  )
}

/**
 * One session: write each sentence the right way, check it against the saved
 * fix, see the result, go on. A right answer on the first try moves the card
 * to Done. A wrong one says "Not quite" and lets the learner try again or see
 * the answer; either way the card comes back next time.
 */
export function Practice({ cards: sessionCards }: { cards: PracticeCard[] }) {
  // Saving progress refreshes the login cookie, and Next.js then re-renders the
  // page with the mastered cards gone. Keep the cards the session started with.
  const [cards] = useState(sessionCards)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [status, setStatus] = useState<Status>("asking")
  /** This card was answered wrong once, so it can't move to Done this session. */
  const [missed, setMissed] = useState(false)
  const [rightCount, setRightCount] = useState(0)
  const [saveError, setSaveError] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const phone = useIsPhone()

  // Keyboard flow: type → Enter checks → Enter goes on. On touch screens the
  // first card waits for a tap, so the keyboard doesn't cover the button at once.
  useEffect(() => {
    if (status !== "asking") nextButton.current?.focus()
    else if (index > 0 || !window.matchMedia("(pointer: coarse)").matches) field.current?.focus()
  }, [status, index])

  const card = cards[index]
  const total = cards.length

  function check() {
    if (!answer.trim()) return
    if (isRightAnswer(answer, card.answers)) {
      setStatus("right")
      if (missed) return
      setRightCount((n) => n + 1)
      markMastered(card.id).catch(() => setSaveError(true))
    } else {
      setMissed(true)
      field.current?.focus()
    }
  }

  function next() {
    setIndex((i) => i + 1)
    setAnswer("")
    setStatus("asking")
    setMissed(false)
  }

  return (
    <div className="flex w-full max-w-[744px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/learn"
          className="flex w-fit items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3 pointer-coarse:py-3"
        >
          <Icon name="arrow-left" />
          My library
        </Link>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">Today’s practice</h1>
        <p className="hidden text-base text-muted-foreground sm:block">Practise with sentences you’ve written yourself.</p>
      </div>

      <section className="flex flex-col gap-6 rounded-[28px] bg-card px-6 py-7 shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] sm:px-8">
        {!card ? (
          <SessionEnd total={total} right={rightCount} saveError={saveError} />
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold text-brand uppercase">
                {SUGGESTION_CATEGORIES[card.category as keyof typeof SUGGESTION_CATEGORIES] ?? "Practice"} · {index + 1} of {total}
              </p>
              <div
                role="progressbar"
                aria-label="Session progress"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={index + 1}
                className="h-[7px] overflow-hidden rounded-md bg-muted"
              >
                <div
                  className="h-full rounded-md bg-progress-fill transition-[width] duration-300 motion-reduce:transition-none"
                  // Fills as cards are answered, not as they're shown.
                  style={{ width: `${((index + (status === "asking" ? 0 : 1)) / total) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-[18px] rounded-2xl bg-background px-5 pt-5 pb-6 sm:px-7 sm:pt-[26px] sm:pb-[30px]">
              <p className="text-[11px] font-bold text-muted-foreground uppercase">Your sentence</p>
              <p lang="sv" className="text-[22px] leading-[1.3] font-semibold tracking-[-0.01em] text-foreground sm:text-[30px]">
                {card.sentence.slice(0, card.changeStart)}
                <span className={MISTAKE}>{card.original}</span>
                {card.sentence.slice(card.changeStart + card.original.length)}
              </p>
              <p className="text-[15px] text-muted-foreground">
                {phone ? "How should the marked words be written?" : "Rewrite the sentence with the marked words fixed."}
              </p>
            </div>

            {/* After "Show correct answer" with nothing typed, an empty box would still ask for input. */}
            <div className={cn("flex flex-col gap-2.5", status === "shown" && !answer.trim() && "hidden")}>
              <label htmlFor="practice-answer" className="text-sm font-semibold text-foreground">
                Your answer
              </label>
              <Textarea
                ref={field}
                id="practice-answer"
                lang="sv"
                value={answer}
                readOnly={status !== "asking"}
                onChange={(event) => setAnswer(event.target.value)}
                aria-describedby={missed && status === "asking" ? "practice-miss" : undefined}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault()
                    if (status === "asking") check()
                  }
                }}
                placeholder={phone ? "Write the corrected words..." : "Write the sentence here..."}
                className="min-h-[84px] resize-none rounded-xl border-foreground/15 bg-card p-[18px] text-base placeholder:text-text-tertiary read-only:bg-background md:text-base"
              />
            </div>

            {missed && status === "asking" && (
              <p id="practice-miss" role="status" className="-mt-3 text-sm text-muted-foreground">
                Not quite. Look at the marked words and try again, or show the answer.
              </p>
            )}

            {status !== "asking" && <Result card={card} status={status} retried={missed} />}

            <div className="flex flex-col items-center gap-4">
              {status === "asking" ? (
                <>
                  <Button
                    size="cta"
                    onClick={check}
                    disabled={!answer.trim()}
                    className="h-[46px] w-full rounded-xl disabled:bg-muted disabled:text-text-tertiary disabled:opacity-100"
                  >
                    Check answer
                  </Button>
                  <button
                    type="button"
                    onClick={() => setStatus("shown")}
                    className="rounded-sm text-sm font-medium text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:-my-3 pointer-coarse:py-3"
                  >
                    Show correct answer
                  </button>
                </>
              ) : (
                <Button ref={nextButton} size="cta" onClick={next} aria-describedby="practice-result" className="h-[46px] w-full rounded-xl">
                  {index + 1 < total ? "Next" : "Finish"}
                  <Icon name="arrow-right" />
                </Button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

/**
 * Right: a lime note. Shown: the right sentence with the change marked, and
 * why, right under the learner's own answer. Focus moves to Next,
 * which points here with aria-describedby, so screen readers read the result
 * with the button.
 */
function Result({
  card,
  status,
  retried,
}: {
  card: PracticeCard
  status: Exclude<Status, "asking">
  retried: boolean
}) {
  if (status === "right") {
    return (
      <div id="practice-result" className="flex flex-col gap-1 rounded-xl bg-accent px-5 py-4 text-accent-foreground">
        <p className="text-[15px] font-semibold">{retried ? "Correct! This one comes back next time, to make it stick." : "Correct!"}</p>
        <p className="text-sm">{card.explanation}</p>
      </div>
    )
  }

  return (
    <div id="practice-result" className="flex flex-col gap-2 rounded-xl bg-background px-5 py-4">
      <p className="text-[13px] font-semibold text-muted-foreground">The right sentence:</p>
      <p lang="sv" className="text-lg leading-snug font-semibold text-foreground">
        {card.fixed.before}
        <mark className={cn("rounded-[4px] bg-accent py-px text-foreground", card.replacement.length <= 2 ? "px-1.5" : "px-[3px]")}>{card.replacement}</mark>
        {card.fixed.after}
      </p>
      <p className="text-sm text-muted-foreground">{card.explanation}</p>
      {card.example && (
        <p lang="sv" className="text-sm text-muted-foreground italic">
          {card.example}
        </p>
      )}
    </div>
  )
}

/** After the last card, or straight away when nothing is left to practise. */
function SessionEnd({ total, right, saveError }: { total: number; right: number; saveError: boolean }) {
  // After Finish the Next button is gone; move focus here so keyboard and
  // screen-reader users land on the result. Not on load with nothing to practise.
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (total > 0) heading.current?.focus()
  }, [total])

  return (
    <div className="flex flex-col items-center gap-2 py-4 text-center">
      <PaperCorrection done className="mb-2 w-[180px]" />
      <h2 ref={heading} tabIndex={-1} className="text-2xl leading-tight font-bold tracking-[-0.02em] text-foreground outline-none">
        {total === 0 ? "Nothing to practise" : "Practice done"}
      </h2>
      <p className="max-w-[380px] text-[15px] leading-6 text-muted-foreground">
        {total === 0
          ? "You’re all caught up. Correct a new text to add more cards."
          : right === total
            ? `You got all ${total} right. They’ve moved to Done.`
            : right === 0
              ? `${total === 1 ? "It’ll" : "They’ll"} come back next time. Every try helps.`
              : `You got ${right} of ${total} right. ${total - right === 1 ? "The other one" : "The others"} will come back next time.`}
      </p>
      {saveError && (
        <p className="text-sm text-destructive">Some answers couldn’t be saved. Those cards will come back next time.</p>
      )}
      <Link href="/learn" className={cn(buttonVariants({ size: "cta" }), "mt-4")}>
        Back to My library
      </Link>
    </div>
  )
}
