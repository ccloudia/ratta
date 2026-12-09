/*
 * White sheets with rounded corners and a correction and nothing else: a
 * streaky burgundy marker stroke, a waxy lime highlighter patch at its end,
 * and thin dark pen streaks across both. After the user's reference photo
 * (2026-12-09), made modern at their request: white, rounded, no paper
 * texture. The rough ink is an SVG filter; the marks draw on with ink-draw
 * (globals.css),
 * burgundy first, then lime, then the dark streaks. Reduced motion shows it
 * finished. `done` adds a lime marker tick, drawn last (the Done tab).
 */
import type { CSSProperties } from "react"

type Stroke = { d: string; color: string; width: number; delay: number; duration: number; opacity?: number; blend?: boolean }

const MARKS: Array<Stroke> = [
  // Burgundy marker: three streaks laid side by side, rising slightly to the right.
  { d: "M92 98.4 C112 97.3 133 95.6 152 94.6", color: "var(--brand)", width: 1.9, delay: 0.3, duration: 0.55 },
  { d: "M92.4 96.8 C113 95.6 134 94 153.5 93", color: "var(--brand)", width: 1.7, delay: 0.36, duration: 0.55, opacity: 0.9 },
  { d: "M93 95.2 C114 94 135 92.4 154 91.5", color: "var(--brand)", width: 1.5, delay: 0.42, duration: 0.55, opacity: 0.85 },
  // Lime highlighter patch over the end of the stroke, multiplied like real ink.
  { d: "M148 94.3 C157 93.6 168 93 178 92.4", color: "var(--action-primary)", width: 9.5, delay: 1.0, duration: 0.45, opacity: 0.75, blend: true },
  // Thin dark pen streaks along the top of the stroke and through the lime.
  { d: "M93 94.4 C120 92.6 150 90.6 177.5 89.4", color: "var(--text-primary)", width: 0.8, delay: 1.35, duration: 0.5, opacity: 0.85 },
  { d: "M95 96.2 C125 94.4 152 92.6 176 91.8", color: "var(--text-primary)", width: 0.6, delay: 1.45, duration: 0.5, opacity: 0.6 },
  { d: "M150 95.6 C160 95 168 94.6 177 94.4", color: "var(--text-primary)", width: 0.7, delay: 1.55, duration: 0.35, opacity: 0.7 },
]

// A quick lime marker tick on the lower right of the front sheet, as thick as a highlighter.
const TICK: Stroke = { d: "M171 163 C176 169 180 175 184 180 C192 165 202 151 215 139", color: "var(--action-primary)", width: 4.5, delay: 1.9, duration: 0.5 }

export function PaperCorrection({ className, done = false }: { className?: string; done?: boolean }) {
  return (
    <svg viewBox="0 0 270 240" aria-hidden className={className}>
      <defs>
        {/* Felt tip on paper: the stroke edges break up a little. */}
        <filter id="marker-rough" x="-5%" y="-80%" width="110%" height="260%">
          <feTurbulence type="fractalNoise" baseFrequency="0.5 0.12" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" />
        </filter>
        <filter id="sheet-shadow" x="-10%" y="-10%" width="125%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="rgb(20,20,26)" floodOpacity="0.06" />
        </filter>
      </defs>

      {/* Back stack: two sheets, turned, the lower one just showing at the top edge. */}
      <g transform="translate(-10 0) rotate(-17.6 137 118)">
        <rect x="49.5" y="35.4" width="172.4" height="161.3" rx="12" fill="var(--surface-card)" filter="url(#sheet-shadow)" />
        <rect x="51" y="37.4" width="172.4" height="161.3" rx="12" fill="var(--surface-card)" filter="url(#sheet-shadow)" />
      </g>

      {/* Front sheet. */}
      <g filter="url(#sheet-shadow)">
        <rect x="76" y="71" width="163" height="150" rx="12" fill="var(--surface-card)" />
      </g>

      {/* Scaled up from the stroke's start so the marks read clearly at small sizes. */}
      <g filter="url(#marker-rough)" transform="translate(92 95) scale(1.35) translate(-92 -95)">
        {MARKS.map((mark, i) => (
          <path
            key={i}
            d={mark.d}
            pathLength={1}
          strokeDasharray={1}
            fill="none"
            stroke={mark.color}
            strokeWidth={mark.width}
            strokeLinecap={mark.blend ? "butt" : "round"}
            opacity={mark.opacity}
            className="animate-ink-draw motion-reduce:animate-none"
            style={
              {
                animationDelay: `${mark.delay}s`,
                animationDuration: `${mark.duration}s`,
                ...(mark.blend ? { mixBlendMode: "multiply" } : {}),
              } satisfies CSSProperties
            }
          />
        ))}
      </g>
      {done && (
        <path
          d={TICK.d}
          pathLength={1}
          strokeDasharray={1}
          fill="none"
          stroke={TICK.color}
          strokeWidth={TICK.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#marker-rough)"
          className="animate-ink-draw motion-reduce:animate-none"
          style={{ animationDelay: `${TICK.delay}s`, animationDuration: `${TICK.duration}s` }}
        />
      )}
    </svg>
  )
}
