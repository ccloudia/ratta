"use client"

import { Loader2Icon } from "lucide-react"

import { TextEditor } from "@/components/ratta/text-editor"
import { TonePicker } from "@/components/ratta/tone-picker"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import type { Tone } from "@/lib/correction/types"

type WritingCardProps = {
  text: string
  onTextChange: (text: string) => void
  tone: Tone
  onToneChange: (tone: Tone) => void
  onSubmit: () => void
  loading: boolean
  error?: string | null
}

export function WritingCard({
  text,
  onTextChange,
  tone,
  onToneChange,
  onSubmit,
  loading,
  error,
}: WritingCardProps) {
  return (
    <Card className="w-full max-w-[780px] gap-7 rounded-[28px] px-6 py-8 shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] ring-0 [--card-spacing:0px] has-data-[slot=card-footer]:pb-8 sm:px-[60px] sm:py-14 sm:has-data-[slot=card-footer]:pb-14">
      <CardHeader>
        <h1 className="text-[32px] leading-10 font-bold tracking-[-0.02em] text-foreground sm:text-[42px] sm:leading-[64px]">
          Sound like yourself in Swedish.
        </h1>
      </CardHeader>

      <CardContent>
        <TextEditor
          value={text}
          onChange={onTextChange}
          onSubmit={onSubmit}
          disabled={loading}
          autoFocus
        />
      </CardContent>

      {error && (
        <Alert variant="destructive" className="-mt-4 border-0 bg-transparent p-0">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <CardFooter className="justify-between gap-3 rounded-none border-t-0 bg-transparent">
        <TonePicker value={tone} onChange={onToneChange} disabled={loading} />
        <Button size="cta" onClick={onSubmit} disabled={loading || !text.trim()}>
          {loading && <Loader2Icon className="animate-spin" />}
          {loading ? "Correcting…" : "Correct text"}
        </Button>
      </CardFooter>
    </Card>
  )
}
