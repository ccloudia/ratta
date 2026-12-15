"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { setKept } from "@/app/learn/actions"
import { applySuggestions } from "@/lib/correction/apply"
import { MAX_TEXT_LENGTH } from "@/lib/correction/types"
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

/**
 * Carries "Keep mine" choices over to a new result for the same text (a tone
 * change, F9 in the 2026-12-06 critique): a new suggestion for exactly the
 * same words in the same place stays kept. Anything else starts applied.
 */
function carryKept(next: CorrectionResult, previous: CorrectionResult | null): CorrectionResult {
  if (!previous || previous.originalText !== next.originalText) return next
  const kept = new Set(
    previous.suggestions.filter((s) => s.status === "kept").map((s) => `${s.start}:${s.end}`)
  )
  if (kept.size === 0) return next
  return {
    ...next,
    suggestions: next.suggestions.map((s) =>
      kept.has(`${s.start}:${s.end}`) ? { ...s, status: "kept" } : s
    ),
  }
}

/** Keeps the library in step with "Keep mine" and Undo. A bonus: a failure never disturbs the results. */
function syncLibrary(originalText: string, suggestion: Suggestion, kept: boolean) {
  setKept(originalText, suggestion, kept).catch((error) => console.error("[library] keep failed", error))
}

/** Applies a state change at once; the default for `reveal`. */
const immediately = (change: () => void) => change()

/**
 * All state for the write → correct → review flow. Components stay
 * presentational. `reveal` runs the switch from the writing screen to the
 * results (e.g. as a view transition); by default it just happens.
 */
export const DRAFT_KEY = "ratta-draft"

export function useCorrection({ reveal = immediately }: { reveal?: (change: () => void) => void } = {}) {
  const [phase, setPhase] = useState<CorrectionPhase>("writing")
  const [text, setText] = useState("")
  // The text survives a reload or a detour to log in, for this tab only (critique F22).
  useEffect(() => {
    const saved = sessionStorage.getItem(DRAFT_KEY)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration; the server has no sessionStorage
    if (saved) setText((current) => current || saved)
  }, [])
  useEffect(() => {
    if (text) sessionStorage.setItem(DRAFT_KEY, text)
    else sessionStorage.removeItem(DRAFT_KEY)
  }, [text])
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
   * Runs a correction. From the writing screen, the editor and its text stay
   * put ("Correcting…") until the first suggestion arrives; then `reveal`
   * switches to the results ("From print to prose") and the rest stream in
   * one by one (user's call, 2026-12-12). With nothing to suggest, the switch
   * happens when the result is in. On the results screen (tone change,
   * edit in place), suggestions stream in place. If it fails from the writing screen,
   * the text stays there with the error, ready to try again. Resolves to
   * whether this request's result was applied.
   */
  const run = useCallback(
    async (
      input: string,
      withTone: Tone,
      from: CorrectionPhase,
      /** A tone change on the same text: the result to carry "Keep mine" choices over from. */
      previous: CorrectionResult | null = null
    ): Promise<boolean> => {
      const id = ++requestId.current
      const isCurrent = () => id === requestId.current
      inFlight.current?.abort()
      const controller = new AbortController()
      inFlight.current = controller
      const fromWriting = from === "writing"
      /** The writing screen has handed over to the results. */
      let revealed = !fromWriting
      /** The final reveal (nothing streamed) resets loading itself, in the same commit as the switch. */
      let revealsResult = false
      /** Failed after the reveal was asked for: the pending switch must not happen. */
      let failed = false
      const showResults = () => {
        if (isCurrent() && !failed) setPhase("results")
      }
      setLoading(true)
      setError(null)
      setActiveId(null)
      // Same normalisation as the server, so streamed offsets fit this text.
      // From the writing screen it fills in out of sight until the reveal.
      setDraft({ originalText: input.normalize("NFC"), suggestions: [] })
      if (!fromWriting) setPhase("results")
      try {
        const next = await streamCorrection(input, withTone, controller.signal, (suggestion) => {
          if (!isCurrent()) return
          if (!revealed) {
            revealed = true
            reveal(showResults)
          }
          setDraft(
            (current) =>
              current && {
                ...current,
                suggestions: [...current.suggestions, suggestion].sort((a, b) => a.start - b.start),
              }
          )
        })
        if (!isCurrent()) return false // a newer request won
        if (!revealed) {
          revealed = revealsResult = true
          reveal(() => {
            if (!isCurrent()) return
            setResult(next)
            setDraft(null)
            setLoading(false)
            setPhase("results")
          })
          return true
        }
        const merged = carryKept(next, previous)
        setResult(merged)
        // The server has just saved every change again, the kept ones too.
        for (const s of merged.suggestions) if (s.status === "kept") syncLibrary(merged.originalText, s, true)
        return true
      } catch (err) {
        failed = true
        if (isCurrent()) {
          setError(err instanceof CorrectionRequestError ? err.message : GENERIC_ERROR)
          if (from === "writing") setPhase("writing")
        }
        return false
      } finally {
        if (isCurrent() && !revealsResult) {
          setDraft(null)
          setLoading(false)
        }
      }
    },
    [reveal]
  )

  /** Checked here too, so an over-long text never leaves the writing screen (F11). */
  const tooLong = text.length > MAX_TEXT_LENGTH

  /** One correction at a time: a second ⌘↵ or click while correcting does nothing. */
  const submit = useCallback(() => {
    if (text.trim() && !tooLong && !loading) void run(text, tone, "writing")
  }, [loading, run, text, tone, tooLong])

  /**
   * A new text sent from the results screen (edit in place): correct it in
   * place, in the tone asked for if there is one. If that fails, the picker
   * goes back to the tone the suggestions on screen were made with.
   */
  const correctNew = useCallback(
    async (next: string, withTone?: Tone): Promise<boolean> => {
      if (!next.trim()) return false
      const previous = tone
      const nextTone = withTone ?? tone
      setText(next)
      setTone(nextTone)
      const request = run(next, nextTone, "results")
      const id = requestId.current
      const applied = await request
      if (!applied && requestId.current === id) setTone(previous)
      return applied
    },
    [run, tone]
  )

  /**
   * On the results screen a new tone produces new suggestions. Words you
   * kept stay kept when the new tone suggests a change to the same words
   * (carryKept); other choices reset. If that fails, the picker goes back to the tone the
   * suggestions on screen were made with.
   */
  const changeTone = useCallback(
    (next: Tone) => {
      const previous = tone
      setTone(next)
      if (phase !== "results") return
      const request = run(result?.originalText ?? text, next, "results", result)
      const id = requestId.current // run() bumps it before its first await
      void request.then((applied) => {
        // Only if no newer request (another tone, "New text") has taken over.
        if (!applied && requestId.current === id) setTone(previous)
      })
    },
    [phase, result, run, text, tone]
  )

  const setStatus = (id: string, status: SuggestionStatus) => {
    const changed = result?.suggestions.find((s) => s.id === id)
    if (result && changed) syncLibrary(result.originalText, changed, status === "kept")
    setResult((current) =>
      current && {
        ...current,
        suggestions: current.suggestions.map((s) => (s.id === id ? { ...s, status } : s)),
      }
    )
  }

  const backToWriting = useCallback(() => {
    requestId.current++
    inFlight.current?.abort()
    setLoading(false)
    setDraft(null)
    setError(null) // an error from the results screen doesn't apply to the editor
    setPhase("writing")
    setActiveId(null)
  }, [])

  /**
   * Logo on results: an empty editor. The result stays in memory, so
   * the returned function brings it back (the toast's "Back to result"),
   * as long as no new correction has started since.
   */
  const startNew = useCallback(() => {
    const previous = text
    backToWriting()
    setText("")
    const id = requestId.current // backToWriting() has just bumped it
    return () => {
      if (requestId.current !== id) return
      setText(previous)
      setPhase("results")
    }
  }, [backToWriting, text])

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
    startNew,
    loading,
    error,
    backToWriting,
  }
}
