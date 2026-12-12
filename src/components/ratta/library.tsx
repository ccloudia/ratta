import Link from "next/link"
import { redirect } from "next/navigation"

import { removeCard } from "@/app/learn/actions"
import { Icon } from "@/components/ratta/icon"
import { PaperCorrection } from "@/components/ratta/paper-correction"
import { buttonVariants } from "@/components/ui/button"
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
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="flex flex-1 flex-col gap-5">
          <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">My library</h1>
          <nav aria-label="Cards" className="flex gap-6 border-b border-foreground/10">
            <TabLink href="/learn" label="To practise" count={toPractise.length} active={tab === "practise"} />
            <TabLink href="/learn?tab=done" label="Done" count={done.length} active={tab === "done"} />
          </nav>
        </div>
        <PractiseBox toPractise={toPractise.length} total={cards.length} />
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

/**
 * While the cards load: the same layout, with grey lines where the text will
 * be, so switching to Learn shows the page at once and nothing moves when the
 * cards arrive. Only the lines pulse; the cards stay solid over the art.
 */
export function LibrarySkeleton() {
  const line = "rounded-full bg-foreground/7 motion-safe:animate-pulse"
  return (
    <div aria-busy className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="flex flex-1 flex-col gap-5">
          <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">My library</h1>
          <div className="flex h-[36px] items-start gap-6 border-b border-foreground/10 pt-1">
            <div className={cn(line, "h-4 w-28")} />
            <div className={cn(line, "h-4 w-16")} />
          </div>
        </div>
        <div className="flex h-[82px] w-full flex-col justify-center gap-3 rounded-xl bg-card px-[22px] shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] lg:w-[288px]">
          <div className={cn(line, "h-4 w-40")} />
          <div className={cn(line, "h-2 w-full")} />
        </div>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="flex h-[148px] flex-col gap-2.5 rounded-[18px] border border-foreground/6 bg-card px-[18px] py-4">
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

/** "24 cards to practise" with progress (Figma "Dagens övning"). Practice itself is the next step. */
function PractiseBox({ toPractise, total }: { toPractise: number; total: number }) {
  const progress = total > 0 ? (total - toPractise) / total : 0

  return (
    <div className="flex w-full items-start gap-3 rounded-xl bg-card px-[22px] pt-[18px] pb-[22px] shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] lg:w-[288px]">
      <div className="flex flex-1 flex-col gap-3">
        <p className="font-heading text-xl leading-[1.1] tracking-[-0.02em] text-foreground">
          {toPractise} {toPractise === 1 ? "card" : "cards"} to practise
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
      </div>
      {toPractise > 0 && (
        <Link href="/learn/practice" aria-label="Start practice" className={cn(buttonVariants({ size: "icon-lg" }), "size-10 rounded-lg")}>
          <Icon name="arrow-right" />
        </Link>
      )}
    </div>
  )
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })

function Card({ card, fixed: { before, after } }: { card: LibraryCard; fixed: { before: string; after: string } }) {
  return (
    <article className="flex h-full flex-col gap-2.5 rounded-[18px] border border-foreground/6 bg-card px-[18px] py-4">
      <p lang="sv" className="text-base font-semibold text-foreground">
        {before}
        <mark className="rounded-[4px] bg-accent px-[3px] py-px text-foreground">{card.replacement}</mark>
        {after}
      </p>
      <p className="text-xs text-muted-foreground">
        You wrote: <span lang="sv">{card.sentence}</span>
      </p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <p className="text-[11px] text-muted-foreground">
          {card.masteredAt ? `Mastered ${DATE.format(new Date(card.masteredAt))}` : `Added ${DATE.format(new Date(card.createdAt))}`}
        </p>
        <form action={removeCard.bind(null, card.id)}>
          <button
            type="submit"
            aria-label="Remove card"
            title="Remove card"
            className="-m-1.5 flex rounded-sm p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Icon name="trash" />
          </button>
        </form>
      </div>
    </article>
  )
}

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
