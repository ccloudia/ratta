import { Card, CardDescription, CardTitle } from "@/components/ui/card"

export function TipCard({ title = "Tip for next time", body }: { title?: string; body: string }) {
  return (
    <Card
      role="note"
      className="w-full gap-1 rounded-[14px] border border-border bg-card px-4 py-3.5 ring-0"
    >
      <CardTitle className="font-sans text-[11px] leading-normal font-semibold tracking-[0.08em] text-brand uppercase">
        {title}
      </CardTitle>
      <CardDescription className="text-[13px] leading-normal text-foreground">{body}</CardDescription>
    </Card>
  )
}
