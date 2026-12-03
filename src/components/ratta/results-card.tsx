"use client"

import { useState } from "react"

import { CopyButton } from "@/components/ratta/copy-button"
import { FeedbackList } from "@/components/ratta/feedback-list"
import { ProfileNudge } from "@/components/ratta/profile-nudge"
import { ResultsChat } from "@/components/ratta/results-chat"
import { SuggestionView } from "@/components/ratta/suggestion-view"
import { TipCard } from "@/components/ratta/tip-card"
import { TonePicker } from "@/components/ratta/tone-picker"
import { ViewToggle, type ViewMode } from "@/components/ratta/view-toggle"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { CorrectionResult, Tone } from "@/lib/correction/types"

type ResultsCardProps = {
  result: CorrectionResult
  /** Suggestions are still arriving: rows appear one by one, nothing is interactive yet. */
  streaming: boolean
  appliedText: string
  tone: Tone
  onToneChange: (tone: Tone) => void
  activeId: string | null
  onSelect: (id: string) => void
  onKeep: (id: string) => void
  onUndo: (id: string) => void
  onBack: () => void
  onNewText: (text: string) => void
  loading: boolean
  error?: string | null
}

export function ResultsCard({
  result,
  streaming,
  appliedText,
  tone,
  onToneChange,
  activeId,
  onSelect,
  onKeep,
  onUndo,
  onBack,
  onNewText,
  loading,
  error,
}: ResultsCardProps) {
  const [mode, setMode] = useState<ViewMode>("corrected")
  const hasChanges = result.suggestions.length > 0
  const { notSwedish } = result

  return (
    <Card className="w-full max-w-[1040px] gap-5 rounded-[28px] px-6 py-8 shadow-[0px_30px_70px_-16px_rgba(20,20,26,0.08),0px_6px_24px_0px_rgba(0,0,0,0.06)] ring-0 [--card-spacing:0px] has-data-[slot=card-footer]:pb-8 sm:px-11 sm:py-9 sm:has-data-[slot=card-footer]:pb-9">
      <CardHeader className="gap-1">
        <Button
          variant="ghost"
          onClick={onBack}
          className="h-auto w-fit cursor-pointer rounded-sm p-0 font-medium whitespace-pre text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          {"←  New text"}
        </Button>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">
          {streaming
            ? "Checking your text…"
            : notSwedish
              ? "This doesn’t look like Swedish."
              : "Your text, corrected."}
        </h1>
      </CardHeader>

      {error && (
        <Alert variant="destructive" className="border-0 bg-transparent p-0">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Text sheet and Feedback column share a top edge, so they stay aligned
          however long the feedback is or when an explanation expands. */}
      <CardContent className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <SuggestionView
            originalText={result.originalText}
            // While streaming, the sheet shows the text as written; the corrected
            // text replaces it once every suggestion is in.
            suggestions={streaming ? [] : result.suggestions}
            mode={hasChanges && !streaming ? mode : "corrected"}
            activeId={activeId}
            onSelect={onSelect}
            busy={streaming}
            toolbarStart={hasChanges && !streaming && <ViewToggle value={mode} onChange={setMode} />}
            toolbarEnd={
              // Nothing to re-tone or copy when the text isn't Swedish.
              !notSwedish &&
              !streaming && (
                <>
                  <TonePicker value={tone} onChange={onToneChange} variant="chip" disabled={loading} />
                  <CopyButton text={appliedText} />
                </>
              )
            }
          />
        </div>

        <Separator orientation="vertical" className="hidden self-stretch lg:block" />

        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">
          <h2 className="font-sans text-[13px] font-semibold text-foreground">Feedback</h2>
          {notSwedish ? (
            <NotSwedishNotice language={notSwedish.language} />
          ) : (
            <FeedbackList
              suggestions={result.suggestions}
              streaming={streaming}
              activeId={activeId}
              onSelect={onSelect}
              onKeep={onKeep}
              onUndo={onUndo}
            />
          )}
          {result.tip && !streaming && <TipCard body={result.tip} />}
        </div>
      </CardContent>

      {!notSwedish && !streaming && (
        <CardFooter className="flex-wrap justify-between gap-3 rounded-none border-t-0 bg-transparent">
          <ProfileNudge />
        </CardFooter>
      )}

      {/* The chat box comes last: it appears once every suggestion is in.
          Hidden rather than unmounted, so a tone change asked for in the chat
          keeps the conversation while the new correction streams in. */}
      <div hidden={streaming}>
        <ResultsChat
          result={result}
          activeId={activeId}
          onToneChange={onToneChange}
          onNewText={onNewText}
          busy={loading}
        />
      </div>
    </Card>
  )
}

function NotSwedishNotice({ language }: { language?: string }) {
  return (
    <div className="flex flex-col gap-1.5 py-2.5 text-sm">
      <p className="font-medium text-foreground">
        {language ? `This looks like ${language}.` : "This doesn’t look like a language Rätta can read."}
      </p>
      <p className="text-muted-foreground">
        Rätta corrects Swedish text. Go back, write in Swedish, and try again.
      </p>
    </div>
  )
}
