"use client"

import { useState } from "react"

import { CopyButton } from "@/components/ratta/copy-button"
import { Icon } from "@/components/ratta/icon"
import { FeedbackList } from "@/components/ratta/feedback-list"
import { ProfileNudge } from "@/components/ratta/profile-nudge"
import { ResultsChat } from "@/components/ratta/results-chat"
import { SuggestionView } from "@/components/ratta/suggestion-view"
import { TipCard } from "@/components/ratta/tip-card"
import { ViewToggle, type ViewMode } from "@/components/ratta/view-toggle"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
  /** Back to the editor with the corrected text, to change it and correct again. */
  onEdit: () => void
  onNewText: (text: string, tone?: Tone) => void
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
  onEdit,
  onNewText,
  loading,
  error,
}: ResultsCardProps) {
  const [mode, setMode] = useState<ViewMode>("corrected")
  const hasChanges = result.suggestions.length > 0
  const { notSwedish } = result

  // ui/card drops its bottom padding when it contains a card footer anywhere
  // inside (has-data-[slot=card-footer]:pb-0). An open explanation card has
  // one, so the has-data overrides keep the bottom padding equal to the top.
  return (
    <Card className="w-full max-w-[1040px] gap-5 rounded-[28px] px-6 py-8 shadow-[0px_30px_70px_-16px_rgba(20,20,26,0.08),0px_6px_24px_0px_rgba(0,0,0,0.06)] overflow-visible ring-0 [--card-spacing:0px] sm:px-11 sm:py-9 has-data-[slot=card-footer]:pb-8 sm:has-data-[slot=card-footer]:pb-9">
      <CardHeader className="gap-1">
        {/* On wide screens the nudge sits on the back link's line, right-aligned
            with the Feedback column. On phones it moves to the end of the
            Feedback column instead, so it doesn't crowd the headline. */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="h-auto w-fit cursor-pointer gap-2 rounded-sm p-0 font-medium pointer-coarse:-my-3 pointer-coarse:py-3 text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              <Icon name="arrow-left" />
              New text
            </Button>
            {/* F21: change one more word in the corrected text, then correct it again. */}
            {hasChanges && !streaming && !notSwedish && (
              <Button
                variant="ghost"
                onClick={onEdit}
                className="h-auto w-fit cursor-pointer rounded-sm p-0 font-medium pointer-coarse:-my-3 pointer-coarse:py-3 text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                Edit this text
              </Button>
            )}
          </div>
          {/* No feedback to save when nothing changed, so no note then either. */}
          {!notSwedish && !streaming && hasChanges && (
            <ProfileNudge className="hidden lg:flex" />
          )}
        </div>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">
          {streaming
            ? "Checking your text…"
            : notSwedish
              ? "This doesn’t look like Swedish."
              : headline(result.suggestions.length)}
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
            // While streaming, the sheet shows the text as written, and each word
            // lights up softly as its suggestion arrives (F30); the corrected
            // text replaces it once every suggestion is in.
            suggestions={result.suggestions}
            mode={hasChanges && !streaming ? mode : "corrected"}
            activeId={activeId}
            onSelect={onSelect}
            busy={streaming}
            toolbarStart={
              hasChanges && !streaming && <ViewToggle value={mode} onChange={setMode} />
            }
            toolbarEnd={
              // Nothing to re-tone or copy when the text isn't Swedish.
              !notSwedish && !streaming && <CopyButton text={appliedText} />
            }
          />
        </div>

        {/* Nothing to fix: the headline says so, and the Feedback column is
            left out so the text stands alone (user's call, 2026-12-06). */}
        {(streaming || notSwedish || hasChanges) && (
          <>
            <Separator orientation="vertical" className="hidden self-stretch lg:block" />

            <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">
              {/* At least as large as the rows it heads (F23). No count: the headline already says how many. */}
              <h2 className="font-sans text-[15px] font-semibold text-foreground">Feedback</h2>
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
              {!notSwedish && !streaming && <ProfileNudge className="lg:hidden" />}
            </div>
          </>
        )}
      </CardContent>

      {/* The chat box comes last: it appears once every suggestion is in, and
          sits right under the content: the card hugs its content (F7, 2026-12-06). Hidden rather than
          unmounted, so a tone change asked for in the chat survives while the
          new correction streams in. */}
      <ResultsChat
        hidden={streaming}
        tone={tone}
        onToneChange={onToneChange}
        onNewText={onNewText}
        busy={loading}
        // Nothing to re-tone when the text isn't Swedish.
        showTone={!notSwedish}
      />
    </Card>
  )
}

function NotSwedishNotice({ language }: { language?: string }) {
  return (
    <Alert className="border-0 bg-transparent px-0 py-2.5 text-sm">
      <AlertTitle className="font-medium text-foreground">
        {language
          ? `This looks like ${language}.`
          : "This doesn’t look like a language Rätta can read."}
      </AlertTitle>
      <AlertDescription className="text-muted-foreground">
        Rätta corrects Swedish text. Go back, write in Swedish, and try again.
      </AlertDescription>
    </Alert>
  )
}

/** Says what the correction found (F28 in the 2026-12-06 critique). */
function headline(changes: number) {
  if (changes === 0) return "Looks good: no changes needed."
  return `${changes} ${changes === 1 ? "change" : "changes"} to sound natural.`
}
