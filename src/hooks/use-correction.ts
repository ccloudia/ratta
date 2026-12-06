"use client"

import { useCallback, useMemo, useRef, useState } from "react"

import { applySuggestions } from "@/lib/correction/apply"
import type {
  CorrectionEvent,
  CorrectionResult,
  Suggestion,
  SuggestionStatus,
  Tone,
} from "@/lib/correction/types"

export type CorrectionPhase = "writing" | "results"

const GENERIC_ERROR = "Something went wrong. Please try again."

/** An error response from the route; its message is written for the user. */
class CorrectionRequestError extends Error {}

/**
 * Calls the correction route and reads its stream of events (one JSON object
 * per line). Each suggestion is passed to `onSuggestion` as it arrives; the
 * promise resolves with the complete result.
 */
async function streamCorrection(
  text: string,
  tone: Tone,
  signal: AbortSignal,
  onSuggestion: (suggestion: Suggestion) => void
): Promise<CorrectionResult> {
  const response = await fetch("/api/correct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, tone }),
    signal,
  })
  if (!response.ok || !response.body) {
    // Invalid input is answered with plain JSON before any streaming starts.
    const body = await response.json().catch(() => null)
    throw new CorrectionRequestError(typeof body?.error === "string" ? body.error : GENERIC_ERROR)
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ""
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += value
    let newline: number
    while ((newline = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newline).trim()
      buffer = buffer.slice(newline + 1)
      if (!line) continue
      const event = JSON.parse(line) as CorrectionEvent
      if (event.type === "suggestion") onSuggestion(event.suggestion)
      else if (event.type === "done") return event.result
      else if (event.type === "error") throw new CorrectionRequestError(event.error)
    }
  }
  // The stream ended without `done` or `error`: the connection dropped.
  throw new CorrectionRequestError(GENERIC_ERROR)
}

/** All state for the write → correct → review flow. Components stay presentational. */
export function useCorrection() {
  const [phase, setPhase] = useState<CorrectionPhase>("writing")
  const [text, setText] = useState("")
  const [tone, setTone] = useState<Tone>("original")
  const [result, setResult] = useState<CorrectionResult | null>(null)
  /**
   * The correction while it streams in: the text plus the suggestions so far.
   * Kept apart from `result` so a failed tone change can fall back to the
   * last complete result.
   */
  const [draft, setDraft] = useState<CorrectionResult | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)
  const inFlight = useRef<AbortController | null>(null)

  /**
   * Runs a correction, switching to the results screen straight away so
   * suggestions can appear as they stream in. If it fails, a correction
   * started from the writing screen goes back there to show the error.
   * Resolves to whether this request's result was applied.
   */
  const run = useCallback(
    async (input: string, withTone: Tone, from: CorrectionPhase): Promise<boolean> => {
      const id = ++requestId.current
      const isCurrent = () => id === requestId.current
      inFlight.current?.abort()
      const controller = new AbortController()
      inFlight.current = controller
      setLoading(true)
      setError(null)
      setActiveId(null)
      // Same normalisation as the server, so streamed offsets fit this text.
      setDraft({ originalText: input.normalize("NFC"), suggestions: [] })
      setPhase("results")
      try {
        const next = await streamCorrection(input, withTone, controller.signal, (suggestion) => {
          if (!isCurrent()) return
          setDraft(
            (current) =>
              current && {
                ...current,
                suggestions: [...current.suggestions, suggestion].sort((a, b) => a.start - b.start),
              }
          )
        })
        if (!isCurrent()) return false // a newer request won
        setResult(next)
        return true
      } catch (err) {
        if (isCurrent()) {
          setError(err instanceof CorrectionRequestError ? err.message : GENERIC_ERROR)
          if (from === "writing") setPhase("writing")
        }
        return false
      } finally {
        if (isCurrent()) {
          setDraft(null)
          setLoading(false)
        }
      }
    },
    []
  )

  const submit = useCallback(() => {
    if (text.trim()) void run(text, tone, "writing")
  }, [run, text, tone])

  /**
   * A new text sent from the results screen (the chat box): correct it in
   * place, in the tone asked for if there is one. If that fails, the picker
   * goes back to the tone the suggestions on screen were made with.
   */
  const correctNew = useCallback(
    (next: string, withTone?: Tone) => {
      if (!next.trim()) return
      const previous = tone
      const nextTone = withTone ?? tone
      setText(next)
      setTone(nextTone)
      const request = run(next, nextTone, "results")
      const id = requestId.current
      void request.then((applied) => {
        if (!applied && requestId.current === id) setTone(previous)
      })
    },
    [run, tone]
  )

  /**
   * On the results screen a new tone produces new suggestions, so earlier
   * choices reset. If that fails, the picker goes back to the tone the
   * suggestions on screen were made with.
   */
  const changeTone = useCallback(
    (next: Tone) => {
      const previous = tone
      setTone(next)
      if (phase !== "results") return
      const request = run(text, next, "results")
      const id = requestId.current // run() bumps it before its first await
      void request.then((applied) => {
        // Only if no newer request (another tone, "New text") has taken over.
        if (!applied && requestId.current === id) setTone(previous)
      })
    },
    [phase, run, text, tone]
  )

  const setStatus = useCallback((id: string, status: SuggestionStatus) => {
    setResult((current) =>
      current && {
        ...current,
        suggestions: current.suggestions.map((s) => (s.id === id ? { ...s, status } : s)),
      }
    )
  }, [])

  const backToWriting = useCallback(() => {
    requestId.current++
    inFlight.current?.abort()
    setLoading(false)
    setDraft(null)
    setError(null) // an error from the results screen doesn't apply to the editor
    setPhase("writing")
    setActiveId(null)
  }, [])

  const appliedText = useMemo(
    () => (result ? applySuggestions(result.originalText, result.suggestions) : ""),
    [result]
  )

  return {
    phase,
    text,
    setText,
    tone,
    changeTone,
    result,
    draft,
    appliedText,
    activeId,
    toggleActive: (id: string) => setActiveId((current) => (current === id ? null : id)),
    keep: (id: string) => setStatus(id, "kept"),
    undo: (id: string) => setStatus(id, "applied"),
    submit,
    correctNew,
    loading,
    error,
    backToWriting,
  }
}
