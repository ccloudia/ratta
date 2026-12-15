"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/** The three sections of the logged-in app (Figma 494:957, the header). */
const SECTIONS = [
  { label: "Correct", href: "/" },
  { label: "Learn", href: "/learn" },
  { label: "Personalize", href: "/personalize" },
]

/**
 * Figma 494:957: plain links 45 apart; the current one burgundy, with a 2px
 * rule 6 under the text. The rule slides to the section you pick, right on
 * the click, while the page loads under it.
 */
export function SectionNav() {
  const pathname = usePathname()
  // Moves on the click; the path has the last word (logo, Back button).
  const [current, setCurrent] = useState(pathname)
  const [seen, setSeen] = useState(pathname)
  if (seen !== pathname) {
    setSeen(pathname)
    setCurrent(pathname)
  }
  const links = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  // Place the rule (set on the element, so no re-render); again when the width changes (fonts, phones).
  useLayoutEffect(() => {
    const place = () => {
      const active = links.current?.querySelector<HTMLElement>("[aria-current]")
      if (!active || !bar.current) return
      bar.current.style.width = `${active.offsetWidth}px`
      bar.current.style.translate = `${active.offsetLeft}px`
    }
    place()
    const observer = new ResizeObserver(place)
    if (links.current) observer.observe(links.current)
    return () => observer.disconnect()
  }, [current])

  return (
    <nav aria-label="Sections" className="order-last flex w-full animate-in justify-center duration-(--motion-default) fade-in-0 sm:order-none sm:w-auto">
      <div ref={links} className="relative flex gap-[45px]">
        {SECTIONS.map(({ label, href }) => {
          const active = href === current
          return (
            <Link
              key={href}
              href={href}
              onNavigate={() => setCurrent(href)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "grid rounded-sm py-1 text-center text-[15px] leading-5 outline-none transition-[color,font-weight] duration-(--motion-default) ease-standard focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "font-semibold text-text-correction" : "text-foreground hover:text-text-correction"
              )}
            >
              <span className="col-start-1 row-start-1">{label}</span>
              {/* Holds the bold width, so the links never shift. */}
              <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
                {label}
              </span>
            </Link>
          )
        })}
        <span
          ref={bar}
          data-bar
          aria-hidden
          className="pointer-events-none absolute top-[30px] left-0 h-0.5 bg-text-correction transition-[translate,width] duration-(--motion-expand) ease-standard"
        />
      </div>
    </nav>
  )
}
