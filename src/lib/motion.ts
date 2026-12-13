import { flushSync } from "react-dom"

/** Motion tokens ("From print to prose"), mirrored from globals.css. */
export const MOTION = {
  fast: 150,
  default: 220,
  expand: 280,
  page: 600,
  illustration: 700,
  stagger: 50,
} as const

/**
 * Runs a screen change (Write ⇄ Corrections) as a view transition, so the
 * named parts (globals.css) move between the two layouts. Reduced motion, or
 * a browser without view transitions: the change happens at once. A new
 * transition safely skips one still running. Resolves when it has finished.
 */
export function withMotion(change: () => void): Promise<void> {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduce || !document.startViewTransition) {
    change()
    return Promise.resolve()
  }
  const transition = document.startViewTransition(() => flushSync(change))
  return transition.finished.catch(() => {}) // a skipped transition still applied the change
}
