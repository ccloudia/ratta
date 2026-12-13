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
import { MOTION } from "@/lib/motion"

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
  /** Focus the box once it has opened ("Ask for changes" expands it). */
  focusOnShow?: boolean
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
  focusOnShow = false,
}: ResultsChatProps) {
  const [draft, setDraft] = useState("")
  const [thinking, setThinking] = useState(false)
  const inFlight = useRef<AbortController | null>(null)
  const inputId = useId()
  const canSend = draft.trim().length > 0 && !busy && !thinking

  useEffect(() => () => inFlight.current?.abort(), [])

  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (hidden || !focusOnShow) return
    const timer = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), MOTION.expand)
    return () => clearTimeout(timer)
  }, [hidden, focusOnShow])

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
    // Under the text's actions, opened from "Ask for changes": a ruled line
    // to write on, like the editor (2026-12-12 redesign).
    <div hidden={hidden} className="w-full">
      <form
        aria-busy={thinking}
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        {/* InputGroup dims itself when anything inside is disabled; here only
            the send button and tone chip are, so the bar keeps its look. */}
        <InputGroup className="h-auto gap-2 rounded-none border-0 border-b border-border-strong bg-transparent px-0 py-2 shadow-none transition-colors focus-within:border-foreground focus-within:ring-0 has-disabled:bg-transparent has-disabled:opacity-100 has-[[data-slot=input-group-control]:focus-visible]:border-foreground has-[[data-slot=input-group-control]:focus-visible]:ring-0 dark:bg-transparent dark:has-disabled:bg-transparent">
          <Label htmlFor={inputId} className="sr-only">
            Change the tone, or write something new
          </Label>
          <InputGroupInput
            ref={inputRef}
            id={inputId}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            readOnly={thinking}
            placeholder="Change the tone, or write something new…"
            autoComplete="off"
            className="h-auto min-w-0 p-0 font-serif text-lg text-foreground placeholder:text-text-secondary read-only:text-muted-foreground md:text-lg"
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
              className="size-9"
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
