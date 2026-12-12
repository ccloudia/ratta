/**
 * The learning tip, set as a footnote under the corrections: a rule, then
 * one line of small text. No box (the redesign avoids cards in cards).
 */
export function TipCard({ title = "Tip for next time", body }: { title?: string; body: string }) {
  return (
    <p role="note" className="mt-4 border-t border-border-strong pt-4 text-[13px] leading-5 text-muted-foreground">
      <span className="font-serif text-[15px] text-text-correction italic">{title}.</span> {body}
    </p>
  )
}
