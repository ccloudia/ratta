"use client"

import { useId, useState } from "react"

import { Icon } from "@/components/ratta/icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { interpretMessage } from "@/lib/chat/mock-chat"
import type { CorrectionResult, Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

type Message = { id: number; from: "user" | "assistant"; text: string }

type ResultsChatProps = {
  result: CorrectionResult
  activeId: string | null
  onToneChange: (tone: Tone) => void
  /** Correct a different text, replacing the one on screen. */
  onNewText: (text: string) => void
  /** A correction is running: typing is fine, sending waits. */
  busy?: boolean
  isLoggedIn?: boolean
}

/**
 * Follow-up chat at the bottom of the results card ("Chat composer" in Figma):
 * one box for questions about a correction, tone changes and new texts.
 * Replies come from lib/chat/mock-chat until there's a model behind it.
 */
export function ResultsChat({
  result,
  activeId,
  onToneChange,
  onNewText,
  busy,
  isLoggedIn = false,
}: ResultsChatProps) {
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const inputId = useId()
  const canSend = draft.trim().length > 0 && !busy

  function send() {
    const message = draft.trim()
    if (!message || busy) return
    const intent = interpretMessage(message, result, { activeId, isLoggedIn })
    setDraft("")

    if (intent.kind === "new-text") {
      // A new text starts a new conversation.
      setMessages([])
      onNewText(message)
      return
    }

    setMessages((current) => [
      ...current,
      { id: current.length, from: "user", text: message },
      { id: current.length + 1, from: "assistant", text: intent.reply },
    ])
    if (intent.kind === "tone") onToneChange(intent.tone)
  }

  return (
    <div className="flex w-full flex-col gap-3 pt-1">
      <Separator />

      {messages.length > 0 && (
        <ol aria-live="polite" aria-label="Conversation" className="flex flex-col gap-2.5 py-1">
          {messages.map((message) => (
            <li
              key={message.id}
              className={cn(
                "max-w-[80%] text-sm leading-normal",
                message.from === "user"
                  ? "self-end rounded-2xl rounded-br-md bg-background px-3.5 py-2 text-foreground"
                  : "self-start text-foreground"
              )}
            >
              {message.text}
            </li>
          ))}
        </ol>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        className="flex w-full items-center gap-3 rounded-[20px] border border-border bg-card py-2 pr-2 pl-5 drop-shadow-[0px_6px_10px_rgba(0,0,0,0.06)] transition-shadow focus-within:border-action-primary focus-within:ring-3 focus-within:ring-action-primary/40"
      >
        <Label htmlFor={inputId} className="sr-only">
          Ask about a correction, or paste a new text
        </Label>
        <Input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask about a correction, or paste a new text…"
          autoComplete="off"
          className="h-auto flex-1 rounded-none border-0 bg-transparent p-0 text-[15px] text-foreground shadow-none placeholder:text-text-tertiary focus-visible:ring-0 md:text-[15px] dark:bg-transparent"
        />
        <Button
          type="submit"
          aria-label="Send"
          disabled={!canSend}
          className="size-10 shrink-0 rounded-[20px] bg-foreground p-0 hover:bg-foreground/85 disabled:bg-border disabled:opacity-100"
        >
          <Icon name="arrow-up" />
        </Button>
      </form>
    </div>
  )
}
