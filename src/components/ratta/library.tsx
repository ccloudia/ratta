import Link from "next/link"
import { redirect } from "next/navigation"

import { CardFrame } from "@/components/ratta/card-actions"
import { Icon } from "@/components/ratta/icon"
import { PaperCorrection } from "@/components/ratta/paper-correction"
import { buttonVariants } from "@/components/ui/button"
import { SUGGESTION_CATEGORIES } from "@/lib/correction/types"
import { getLibrary, type LibraryCard } from "@/lib/library"
import { fixedAround } from "@/lib/practice"
import { cn } from "@/lib/utils"

export type LibraryTab = "practise" | "done"

/** My library (Figma "Logged in – Learn / My library v2"). Reads the session, so render it inside <Suspense>. */
export async function Library({ tab }: { tab: LibraryTab }) {
  const cards = await getLibrary()
  if (!cards) redirect("/login")

  const toPractise = cards.filter((card) => !card.masteredAt)
  const done = cards.filter((card) => card.masteredAt)
  const shown = tab === "done" ? done : toPractise

  // A brand-new library: tabs, counts and the practise box mean nothing yet,
  // so the page shows what a card will look like instead.
  if (cards.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">My library</h1>
        <NoCardsYet />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Phones: heading, practise box, then the tabs right above the cards they switch. */}
      <div className={HEADER_GRID}>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">My library</h1>
        <PractiseBox toPractise={toPractise.length} total={cards.length} />
        <nav aria-label="Cards" className="flex gap-6 border-b border-foreground/10 lg:row-start-2">
          <TabLink href="/learn" label="To practise" count={toPractise.length} active={tab === "practise"} />
          <TabLink href="/learn?tab=done" label="Done" count={done.length} active={tab === "done"} />
        </nav>
      </div>

      {shown.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
          {shown.map((card) => (
            <li key={card.id}>
              <Card card={card} fixed={fixedAround(card, cards)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyTab tab={tab} />
      )}
    </div>
  )
}

/** Desktop: heading over tabs on the left, practise box on the right. */
const HEADER_GRID = "grid gap-6 lg:grid-cols-[1fr_288px] lg:items-center lg:gap-x-12 lg:gap-y-5 [&>:nth-child(2)]:lg:col-start-2 [&>:nth-child(2)]:lg:row-span-2 [&>:nth-child(2)]:lg:row-start-1"

/**
 * While the cards load: the same layout, with grey lines where the text will
 * be, so switching to Learn shows the page at once and nothing moves when the
 * cards arrive. Only the lines pulse; the cards stay solid over the art.
 */
export function LibrarySkeleton() {
  const line = "rounded-full bg-foreground/7 motion-safe:animate-pulse"
  return (
    <div aria-busy className="flex flex-col gap-6">
      <div className={HEADER_GRID}>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">My library</h1>
        <div className="flex h-[134px] w-full flex-col justify-center gap-3 rounded-xl bg-card px-[22px] shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)]">
          <div className={cn(line, "h-4 w-40")} />
          <div className={cn(line, "h-2 w-full")} />
          <div className={cn(line, "h-3 w-24")} />
        </div>
        <div className="flex h-[36px] items-start gap-6 border-b border-foreground/10 pt-1 lg:row-start-2">
          <div className={cn(line, "h-4 w-28")} />
          <div className={cn(line, "h-4 w-16")} />
        </div>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className="flex h-[196px] flex-col gap-2.5 rounded-[18px] border border-foreground/6 bg-card px-[18px] py-4">
            <div className={cn(line, "h-4 w-[85%]")} />
            <div className={cn(line, "h-4 w-[55%]")} />
            <div className={cn(line, "mt-1 h-3 w-[70%]")} />
            <div className={cn(line, "mt-auto h-2.5 w-16")} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function TabLink({ href, label, count, active }: { href: string; label: string; count: number; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        // The 2px underline sits on the row's 1px baseline, as in Figma.
        "-mb-px flex items-center gap-1.5 border-b-2 pb-2.5 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active
          ? "border-foreground font-semibold text-foreground"
          : "border-transparent font-medium text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
      <span
        className={cn(
          "rounded-sm px-[7px] py-0.5 text-xs font-semibold tabular-nums",
          active ? "bg-foreground text-background" : "bg-foreground/7 text-muted-foreground"
        )}
      >
        {count}
      </span>
    </Link>
  )
}

/** "24 cards to practise" with progress and the way into Practice (Figma "Dagens övning"). */
function PractiseBox({ toPractise, total }: { toPractise: number; total: number }) {
  const progress = total > 0 ? (total - toPractise) / total : 0

  return (
    <div className="flex w-full flex-col gap-3 rounded-xl bg-card px-[22px] pt-[18px] pb-5 shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)]">
      <p className="font-heading text-xl leading-[1.1] tracking-[-0.02em] text-foreground">
        {toPractise === 0 ? "All cards practised" : `${toPractise} ${toPractise === 1 ? "card" : "cards"} to practise`}
      </p>
      <div
        role="progressbar"
        aria-label="Cards done"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={total - toPractise}
        className="h-2 overflow-hidden rounded-full bg-background"
      >
        <div className="h-full rounded-full bg-progress-fill" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="flex min-h-10 items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground tabular-nums">
          {total - toPractise} of {total} done
        </p>
        {toPractise > 0 && (
          <Link href="/learn/practice" className={cn(buttonVariants({ size: "cta" }), "h-10")}>
            Practise
            <Icon name="arrow-right" />
          </Link>
        )}
      </div>
    </div>
  )
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })

/**
 * The right sentence with the new words in lime, why it changed, and what the
 * user wrote with their mistake under a burgundy pen line.
 */
function Card({ card, fixed: { before, after } }: { card: LibraryCard; fixed: { before: string; after: string } }) {
  const end = card.changeStart + card.original.length
  const category = SUGGESTION_CATEGORIES[card.category as keyof typeof SUGGESTION_CATEGORIES]
  // On the Done tab the date is when it was mastered; the tab already says so.
  const date = card.masteredAt ? DATE.format(new Date(card.masteredAt)) : `Added ${DATE.format(new Date(card.createdAt))}`

  return (
    <CardFrame id={card.id} done={Boolean(card.masteredAt)} meta={category ? `${category} · ${date}` : date}>
      <p lang="sv" className="text-base font-semibold text-foreground">
        {before}
        {/* A one- or two-letter fix ("i") would be a sliver; give it room. */}
        <mark className={cn("rounded-[4px] bg-accent py-px text-foreground", card.replacement.length <= 2 ? "px-1.5" : "px-[3px]")}>
          {card.replacement}
        </mark>
        {after}
      </p>
      <p className="text-[13px] leading-5 text-muted-foreground">{card.explanation}</p>
      <p className="text-xs text-muted-foreground">
        You wrote:{" "}
        <span lang="sv">
          {card.sentence.slice(0, card.changeStart)}
          <span className={MISTAKE}>{card.original}</span>
          {card.sentence.slice(end)}
        </span>
      </p>
    </CardFrame>
  )
}

/** The user's original mistake: a wavy burgundy pen line, so it doesn't read as a link. */
export const MISTAKE = "text-brand underline decoration-brand decoration-wavy decoration-1 underline-offset-[3px]"

/** Shown until the first card exists: old paper with a corrected line of type, and one line, no box and no button. */
function NoCardsYet({
  done = false,
  title = "No cards yet",
  body = "Once you have corrections, they’ll appear here.",
}: {
  done?: boolean
  title?: string
  body?: string
}) {
  return (
    <div data-empty-library className="flex flex-col items-center gap-2 pt-6 pb-10 text-center">
      <PaperCorrection done={done} className="mb-2 w-[200px] sm:w-[240px]" />
      <h2 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-foreground">{title}</h2>
      <p className="max-w-[380px] text-[15px] leading-6 text-muted-foreground">{body}</p>
    </div>
  )
}

/** One tab is empty but the library isn't. */
function EmptyTab({ tab }: { tab: LibraryTab }) {
  if (tab === "done") {
    return <NoCardsYet done title="Nothing practised yet" body="Cards move here once you’ve practised them." />
  }
  return (
    <p className="py-6 text-[15px] text-muted-foreground">
      You’re all caught up.{" "}
      <Link href="/" className="rounded-sm font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
        Correct a new text
      </Link>{" "}
      to add more cards.
    </p>
  )
}
