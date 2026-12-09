import { Card, CardDescription, CardTitle } from "@/components/ui/card"

export function TipCard({ title = "Tip for next time", body }: { title?: string; body: string }) {
  return (
    <Card
      role="note"
      // No border: a bordered card inside the results card read as a box in a
      // box (F31). The sheet's grey sets it apart instead.
      className="w-full gap-1 rounded-[14px] bg-surface-highlight/60 px-4 py-3.5 ring-0"
    >
      <CardTitle className="font-sans text-[11px] leading-normal font-semibold tracking-[0.08em] text-brand uppercase">
        {title}
      </CardTitle>
      <CardDescription className="text-[13px] leading-normal text-foreground">{body}</CardDescription>
    </Card>
  )
}
