import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"

import { Icon } from "@/components/ratta/icon"
import { LibraryNotebook, type LibrarySentence } from "@/components/ratta/library-notebook"
import { buttonVariants } from "@/components/ui/button"
import { SUGGESTION_CATEGORIES } from "@/lib/correction/types"
import { getLibrary, type LibraryCard } from "@/lib/library"
import { cn } from "@/lib/utils"

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })
const DATE_YEAR = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" })

/** "15 Dec", with the year once it isn't this year. */
function dateLabel(iso: string) {
  const date = new Date(iso)
  return (date.getFullYear() === new Date().getFullYear() ? DATE : DATE_YEAR).format(date)
}

/**
 * My library (Figma "Learn / MVP", 399:697–399:1074): the user's sentences,
 * numbered, and in the margin the corrections of the one selected. No tabs
 * or done state (user's call, 2026-12-13): a correction answered right in
 * Practice leaves the list (user's call, 2026-12-14). Reads the session, so
 * render it inside <Suspense>.
 */
export async function Library() {
  const library = await getLibrary()
  if (!library) redirect("/login")
  const cards = library.filter((card) => !card.masteredAt)

  return (
    <div className="mx-auto flex w-full max-w-[1104px] flex-col">
      <LibraryHeading exercises={cards.length} />
      <div className="animate-arrive">
        {cards.length > 0 ? <LibraryNotebook sentences={bySentence(cards)} /> : <NoCardsYet />}
      </div>
    </div>
  )
}

/** "Learn" and a line about it over a rule, as on Personalize, with the way into Practice on the right, centred on both (phones: on the title). */
function LibraryHeading({ exercises }: { exercises: number }) {
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-[11px] border-b border-border-strong pb-[30px]">
      <div className="relative w-fit">
        <h1 className="font-serif text-[40px] leading-[56px] font-normal text-foreground sm:text-[56px] sm:leading-[76px]">Learn</h1>
        {/* The book print beside the title (Figma 558:1046).
            Not on phones (no room), nor on the empty page, which has its own book. */}
        {exercises > 0 && (
          <Image
            src="/art/learn-book.png"
            alt=""
            aria-hidden
            priority
            width={71}
            height={73}
            className="pointer-events-none absolute top-0.5 left-[calc(100%+24px)] max-w-none max-sm:hidden"
          />
        )}
      </div>
      {exercises > 0 && (
        <Link href="/learn/practice" className={cn(buttonVariants({ size: "cta" }), "sm:row-span-2 sm:min-w-[136px]")}>
          Practise ({exercises})
          <Icon name="arrow-right" />
        </Link>
      )}
      <p className="max-sm:col-span-full sm:col-start-1 text-[17px] leading-[23px] text-muted-foreground">
        Revisit your corrections and practise what you’ve learned.
      </p>
    </header>
  )
}

/** One entry per sentence, newest first, with its corrections in reading order. */
function bySentence(cards: LibraryCard[]): LibrarySentence[] {
  const sentences = new Map<string, LibrarySentence>()
  for (const card of cards) {
    let entry = sentences.get(card.sentence)
    if (!entry) {
      // Cards come newest first, so the first one dates the sentence.
      entry = { text: card.sentence, date: dateLabel(card.createdAt), corrections: [] }
      sentences.set(card.sentence, entry)
    }
    entry.corrections.push({
      id: card.id,
      start: card.changeStart,
      original: card.original,
      replacement: card.replacement,
      category: SUGGESTION_CATEGORIES[card.category as keyof typeof SUGGESTION_CATEGORIES] ?? null,
      explanation: card.explanation,
    })
  }
  const list = [...sentences.values()]
  for (const sentence of list) sentence.corrections.sort((a, b) => a.start - b.start)
  return list
}

/**
 * While the library loads: the same layout, with grey lines where the text
 * will be, so switching to Learn shows the page at once. Only the lines pulse,
 * and only when loading takes a moment.
 */
export function LibrarySkeleton() {
  const line = "rounded-full bg-foreground/7 motion-safe:animate-pulse"
  return (
    <div aria-busy className="mx-auto flex w-full max-w-[1104px] flex-col">
      <LibraryHeading exercises={0} />
      <div className="flex animate-late flex-col gap-10 pt-8 lg:flex-row lg:gap-12">
        <div className="flex flex-col gap-9 lg:flex-1">
          {[["w-[90%]", "w-[60%]"], ["w-[45%]"], ["w-[55%]"]].map((widths, i) => (
            <div key={i} className="flex flex-col gap-4 pt-2 pl-10">
              {widths.map((width) => (
                <div key={width} className={cn(line, "h-4", width)} />
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4 rounded-[16px] border border-border-default bg-surface-card p-6 sm:p-7 lg:w-[408px]">
          <div className={cn(line, "h-6 w-40")} />
          <div className={cn(line, "mt-4 h-3 w-24")} />
          <div className={cn(line, "h-4 w-36")} />
          <div className={cn(line, "h-3 w-[80%]")} />
        </div>
      </div>
    </div>
  )
}

/**
 * Shown until the first correction is saved (Figma "Learn / Empty library",
 * 427:925): the open-book print beside a headline, one line and the way to Correct.
 */
function NoCardsYet() {
  return (
    <div className="flex flex-col items-start gap-8 pt-12 sm:flex-row sm:items-center sm:justify-center sm:gap-[92px] sm:pt-[155px]">
      <Image
        src="/art/empty-book.png"
        alt=""
        aria-hidden
        width={208}
        height={222}
        className="w-[150px] shrink-0 sm:w-[208px]"
      />
      <div className="flex flex-col items-start">
        <h2 className="font-serif text-[34px] leading-[44px] font-normal tracking-[-0.02em] text-foreground sm:text-[44px] sm:leading-[58px]">
          Nothing to review yet.
        </h2>
        <p className="mt-[22px] max-w-[470px] text-[17px] leading-[27px] text-muted-foreground">
          Check a Swedish text and your corrections will be saved here, ready to practise.
        </p>
        <Link href="/" className={cn(buttonVariants({ size: "cta" }), "mt-[39px] h-[46px] w-[152px] text-sm")}>
          Check a text
        </Link>
      </div>
    </div>
  )
}
