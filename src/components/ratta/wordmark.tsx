import Link from "next/link"

import { cn } from "@/lib/utils"

/*
 * The word is laid out three times in exactly the same place, each copy
 * clipped to its own part: everything but the dots of the ä, the left dot,
 * the right dot. Together they are the plain word, and each dot can move
 * alone. Measured on the 34px wordmark.
 */
const WITHOUT_DOTS =
  "[clip-path:polygon(-4px_-8px,15.5px_-8px,15.5px_8.5px,31px_8.5px,31px_-8px,84px_-8px,84px_42px,-4px_42px)]"
const DOTS = [
  "[clip-path:polygon(15.5px_-8px,23.1px_-8px,23.1px_8.5px,15.5px_8.5px)] group-hover/logo:delay-80",
  "[clip-path:polygon(23.1px_-8px,31px_-8px,31px_8.5px,23.1px_8.5px)] group-hover/logo:delay-140",
]

/**
 * The "rätta" logo, linking home. On hover a pen line draws under it, and the
 * dots of the ä hop as the pen passes (user's call, 2026-12-15). Mouse only.
 * Reduced motion (globals.css): the line is simply there, and the dots stay.
 */
export function Wordmark() {
  return (
    <Link
      href="/"
      className="group/logo relative w-fit rounded-md font-heading text-[34px] leading-none font-extrabold tracking-[-0.04em] text-brand outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className={cn("block", WITHOUT_DOTS)}>rätta</span>
      {DOTS.map((dot) => (
        <span
          key={dot}
          aria-hidden
          // The hop is all in the easing: it ends where it began (0.01px off), passing 2.5px up on the way.
          className={cn(
            "pointer-events-none absolute inset-0 transition-[translate] duration-200 ease-out select-none group-hover/logo:-translate-y-[0.01px] group-hover/logo:duration-480 group-hover/logo:ease-ink-hop",
            dot
          )}
        >
          rätta
        </span>
      ))}
      <svg
        aria-hidden
        viewBox="0 0 76 8"
        width={76}
        height={8}
        fill="none"
        className="pointer-events-none absolute top-[30px] left-0 overflow-visible"
      >
        <path
          d="M2.4 4.5C10 3.1 19 3 28 3.8S47 5.1 56 4 68.5 2.7 73.6 3.3"
          pathLength={1}
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          // Offset a little past 1, so the round cap doesn't show at rest.
          className="transition-[stroke-dashoffset] duration-200 ease-in-out [stroke-dasharray:1_2] [stroke-dashoffset:1.05] group-hover/logo:duration-300 group-hover/logo:[stroke-dashoffset:0]"
        />
      </svg>
    </Link>
  )
}
