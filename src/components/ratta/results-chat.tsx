"use client"

import { useEffect, useId, useRef, useState } from "react"
import { toast } from "sonner"

import { Icon } from "@/components/ratta/icon"
import { TonePicker } from "@/components/ratta/tone-picker"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import type { ChatReply } from "@/lib/chat/types"
import type { Tone } from "@/lib/correction/types"

type ResultsChatProps = {
  tone: Tone
  onToneChange: (tone: Tone) => void
  /** Correct a different text, replacing the one on screen, in `tone` if given. */
  onNewText: (text: string, tone?: Tone) => void
  /** A correction is running: typing is fine, sending waits. */
  busy?: boolean
  /** Show the "Change tone" chip in the bar. */
  showTone?: boolean
  hidden?: boolean
  isLoggedIn?: boolean
}

const GENERIC_ERROR = "Something went wrong. Please try again."

async function askChat(message: string, tone: Tone, signal: AbortSignal): Promise<ChatReply> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, tone }),
    signal,
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body || typeof body.reply !== "string") {
    throw new Error(typeof body?.error === "string" ? body.error : GENERIC_ERROR)
  }
  return body as ChatReply
}

/**
 * The bar at the bottom of the results card ("Chat composer" in Figma). It
 * sits at the bottom of the results card and does two things for now: correct a
 * new text (optionally in a tone) and change the tone of the text on screen.
 * /api/chat works out which one a message asks for.
 *
 * There's no conversation: a new text simply replaces the one in the text
 * sheet, and a tone change shows in the tone picker. A message the chat
 * can't act on just stays in the box; errors show as a toast.
 */
export function ResultsChat({
  tone,
  onToneChange,
  onNewText,
  busy,
  showTone = true,
  hidden,
  isLoggedIn = false,
}: ResultsChatProps) {
  const [draft, setDraft] = useState("")
  const [thinking, setThinking] = useState(false)
  const inFlight = useRef<AbortController | null>(null)
  const inputId = useId()
  const canSend = draft.trim().length > 0 && !busy && !thinking

  useEffect(() => () => inFlight.current?.abort(), [])

  async function send() {
    const message = draft.trim()
    if (!message || busy || thinking) return
    // The message stays in the box until the chat has decided what it is.
    setThinking(true)

    const controller = new AbortController()
    inFlight.current = controller
    try {
      const { action } = await askChat(message, tone, controller.signal)
      const wantsLikeMe =
        (action.kind === "tone" && action.tone === "like-me") ||
        (action.kind === "new-text" && action.tone === "like-me")

      if (wantsLikeMe && !isLoggedIn) {
        toast("“Like me” learns from your past texts, so it needs a profile. Log in to use it.")
      } else if (action.kind === "new-text") {
        setDraft("")
        onNewText(action.text, action.tone)
      } else if (action.kind === "tone") {
        setDraft("")
        onToneChange(action.tone)
      }
      // Anything else ("none"): the message stays in the box to edit.
    } catch (error) {
      if (controller.signal.aborted) return
      toast.error(error instanceof Error ? error.message : GENERIC_ERROR)
    } finally {
      if (inFlight.current === controller) {
        inFlight.current = null
        setThinking(false)
      }
    }
  }

  return (
    // Last child of the results card, right under the content (the card hugs
    // its content since 2026-12-06, F7). Sticky, so on a long page it stays
    // at the bottom of the screen while the card scrolls under it, and comes
    // to rest inside the card at the end.
    <div hidden={hidden} className="sticky bottom-6 z-10 mx-auto w-full max-w-[620px] pt-4">
      <form
        aria-busy={thinking}
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        {/* InputGroup dims itself when anything inside is disabled; here only
            the send button and tone chip are, so the bar keeps its look. */}
        <InputGroup className="h-auto gap-2 has-disabled:bg-card has-disabled:opacity-100 dark:has-disabled:bg-card rounded-[20px] border-border bg-card py-2 pr-2 pl-5 drop-shadow-[0px_6px_10px_rgba(0,0,0,0.06)] transition-shadow focus-within:border-action-primary focus-within:ring-3 focus-within:ring-action-primary/40 has-[[data-slot=input-group-control]:focus-visible]:border-action-primary has-[[data-slot=input-group-control]:focus-visible]:ring-action-primary/40 dark:bg-card">
          <Label htmlFor={inputId} className="sr-only">
            Write something new
          </Label>
          <InputGroupInput
            id={inputId}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            readOnly={thinking}
            placeholder="Write something new…"
            autoComplete="off"
            className="h-auto min-w-0 p-0 text-base text-foreground placeholder:text-text-tertiary read-only:text-muted-foreground md:text-base"
          />
          <InputGroupAddon align="inline-end" className="gap-2 p-0 has-[>button]:mr-0">
            {showTone && (
              <TonePicker
                value={tone}
                onChange={onToneChange}
                variant="chip"
                menuSide="top"
                disabled={busy || thinking}
                isLoggedIn={isLoggedIn}
                className="bg-background hover:bg-accent data-popup-open:bg-accent data-[size=sm]:h-9 data-[size=sm]:rounded-full data-[size=sm]:px-3.5 dark:bg-background dark:hover:bg-accent"
              />
            )}
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-sm"
              aria-label={thinking ? "Sending" : "Send"}
              disabled={!canSend}
              className="size-10 rounded-[20px] bg-foreground text-white hover:bg-foreground/85 disabled:bg-border disabled:opacity-100"
            >
              {thinking ? (
                <Spinner aria-hidden className="text-muted-foreground" />
              ) : (
                <Icon name="arrow-up" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
