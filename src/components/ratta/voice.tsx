"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteVoice, saveSummary, saveVoice, setLikeMeDefault } from "@/app/personalize/actions"
import { Icon } from "@/components/ratta/icon"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

// Client copies of the limits in lib/voice.ts (that file is server-only).
const MAX_TEXTS = 20
const MAX_TEXT_LENGTH = 20_000
const MAX_DESCRIPTION_LENGTH = 1_000
const MAX_SUMMARY_LENGTH = 200

type VoiceText = { name: string; text: string }
type Profile = {
  texts: VoiceText[]
  description: string
  summary: string
  habits: string[]
  likeMeDefault: boolean
}

/** Lora section heading, as on Learn. */
const HEADING = "font-serif text-[28px] leading-[38px] font-normal text-foreground"
const SUB = "text-[15px] leading-[21px] text-muted-foreground"

/** Firefox has no field-sizing yet: grow the instructions field by hand there. */
function grow(field: HTMLTextAreaElement | null) {
  if (!field || CSS.supports("field-sizing", "content")) return
  field.style.height = "auto"
  field.style.height = `${field.scrollHeight}px`
}

function words(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

/**
 * My voice (Figma "Personalize / My voice", 494:957): writing samples and
 * instructions on the left, the profile they make on the right, past a rule.
 * No cards: rules and type do the separating, as on Learn.
 */
export function Voice({ profile }: { profile: Profile | null }) {
  const [texts, setTexts] = useState<VoiceText[]>(profile?.texts ?? [])
  const [description, setDescription] = useState(profile?.description ?? "")
  const [analysing, startAnalysing] = useTransition()
  const instructions = useRef<HTMLTextAreaElement>(null)
  useEffect(() => grow(instructions.current), [])

  function addTexts(added: VoiceText[]) {
    const kept = added.filter((t) => t.text.trim() && t.text.length <= MAX_TEXT_LENGTH)
    if (added.some((t) => t.text.length > MAX_TEXT_LENGTH)) toast("Texts can be up to 20,000 characters. Split longer ones up.")
    if (texts.length + kept.length > MAX_TEXTS) toast(`You can add up to ${MAX_TEXTS} texts.`)
    setTexts([...texts, ...kept].slice(0, MAX_TEXTS))
  }

  // "Paste text": a paste anywhere on the page, outside the instructions field, adds a text.
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const target = event.target as HTMLElement
      if (target.closest("textarea, input, [contenteditable]")) return
      const text = event.clipboardData?.getData("text/plain").trim()
      if (!text) return
      const first = text.split(/\s+/).slice(0, 6).join(" ")
      addTexts([{ name: words(text) > 6 ? `${first}…` : first, text }])
    }
    document.addEventListener("paste", onPaste)
    return () => document.removeEventListener("paste", onPaste)
  })

  function analyse() {
    startAnalysing(async () => {
      const error = await saveVoice(texts, description)
      if (error) toast(error)
    })
  }

  const canAnalyse = (texts.length > 0 || description.trim().length > 0) && !analysing

  return (
    <div className="mx-auto flex w-full max-w-[1104px] flex-col">
      <header className="flex flex-col gap-[11px] border-b border-border-strong pb-[30px]">
        <h1 className="font-serif text-[40px] leading-[56px] font-normal text-foreground sm:text-[56px] sm:leading-[76px]">My voice</h1>
        <p className="text-[17px] leading-[23px] text-muted-foreground">
          Share writing samples, give instructions or do both to shape your “Like me” tone.
        </p>
      </header>

      <div className="flex flex-col gap-12 pt-8 lg:flex-row lg:gap-0">
        <div className="flex w-full min-w-0 flex-col lg:w-[626px] lg:shrink-0">
          <section aria-labelledby="voice-samples" className="flex flex-col">
            <h2 id="voice-samples" className={HEADING}>
              Writing samples
            </h2>
            <p className={cn(SUB, "mt-[9px]")}>Add emails, messages or posts you’ve written, preferably in Swedish.</p>
            <Dropzone onAdd={addTexts} />
            {texts.length > 0 && (
              <ul className="mt-4 flex flex-col">
                {texts.map((t, i) => (
                  <li key={i} className="flex items-center gap-3 border-b border-border-strong py-3">
                    <p className="min-w-0 flex-1 truncate text-[15px] text-foreground">{t.name}</p>
                    <p className="shrink-0 text-[13px] text-muted-foreground">{words(t.text).toLocaleString("en")} words</p>
                    <button
                      type="button"
                      aria-label={`Remove ${t.name}`}
                      onClick={() => setTexts((current) => current.filter((_, j) => j !== i))}
                      className="-m-1 rounded-sm p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <Icon name="remove" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Figma's 83px is from the drop area; under a list of texts, less. */}
          <section aria-labelledby="voice-instructions" className={cn("flex flex-col", texts.length > 0 ? "mt-14" : "mt-[83px]")}>
            <h2 id="voice-instructions" className={HEADING}>
              How would you like to sound?
            </h2>
            <p className={cn(SUB, "mt-3")}>Your instructions take priority over your writing samples.</p>
            {/* One line that grows, over a rule, with the count on the right (Figma "Writing field baseline"). */}
            <label className="mt-6 flex items-end gap-4 border-b border-border-strong pb-2 focus-within:border-foreground">
              <span className="sr-only">Your instructions</span>
              <textarea
                ref={instructions}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value)
                  grow(e.target)
                }}
                maxLength={MAX_DESCRIPTION_LENGTH}
                rows={1}
                placeholder="Keep it short and cheerful!"
                className="field-sizing-content min-h-8 flex-1 resize-none bg-transparent font-serif text-[23px] leading-8 text-foreground outline-none placeholder:text-muted-foreground"
              />
              <span className="shrink-0 pb-1.5 text-[13px] leading-[18px] text-muted-foreground tabular-nums">
                {description.length.toLocaleString("en")} / {MAX_DESCRIPTION_LENGTH.toLocaleString("en")}
              </span>
            </label>
          </section>

          <div className="mt-[39px] flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-sm leading-[19px] text-muted-foreground">
              <Icon name="lock" />
              Only used for your profile. Delete anytime.
            </p>
            <Button size="cta" disabled={!canAnalyse} onClick={analyse} className="h-[46px] min-w-[176px]">
              {analysing && <Spinner />}
              {analysing ? "Updating…" : profile ? "Update profile" : "Create profile"}
            </Button>
          </div>
        </div>

        <div aria-hidden className="hidden w-px shrink-0 self-stretch bg-border-strong lg:mx-[51px] lg:block" />

        <ProfileColumn profile={profile} analysing={analysing} />
      </div>
    </div>
  )
}

/** Drop .txt files or click to pick them. Word and PDF come later (user's call, 2026-12-11). */
function Dropzone({ onAdd }: { onAdd: (texts: VoiceText[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  async function read(files: FileList | null) {
    if (!files?.length) return
    const list = Array.from(files)
    const txt = list.filter((f) => f.name.toLowerCase().endsWith(".txt") || f.type === "text/plain")
    if (txt.length < list.length) toast("Only .txt files for now. Open other files and paste the text instead.")
    onAdd(await Promise.all(txt.map(async (f) => ({ name: f.name.replace(/\.txt$/i, ""), text: (await f.text()).trim() }))))
  }

  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        read(e.dataTransfer.files)
      }}
      // Figma "Drop area": a dashed frame on the paper, 124 tall.
      className={cn(
        "mt-[22px] flex h-[124px] w-full cursor-pointer flex-col items-center justify-center rounded-[5px] border border-dashed border-border-strong outline-none transition-colors hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50",
        over && "border-foreground/40 bg-surface-highlight/50"
      )}
    >
      <Icon name="upload" className="text-foreground" />
      <span className="mt-2 text-base leading-[22px] font-semibold text-text-correction">Drop files here or paste text</span>
      <span className="mt-[7px] text-sm leading-[19px] whitespace-pre text-muted-foreground">{`.txt  ·  max ${MAX_TEXTS} texts`}</span>
      <input
        ref={input}
        type="file"
        accept=".txt,text/plain"
        multiple
        hidden
        onChange={(e) => {
          read(e.target.files)
          e.target.value = ""
        }}
      />
    </button>
  )
}

/** "Your voice profile": the one-line summary, and whether "Like me" is the default tone. */
function ProfileColumn({ profile, analysing }: { profile: Profile | null; analysing: boolean }) {
  const [likeMe, setLikeMe] = useState(profile?.likeMeDefault ?? true)
  const [deleting, startDeleting] = useTransition()
  // Edit: the summary becomes a field, in place, with Save and Cancel.
  const [draft, setDraft] = useState<string | null>(null)
  const [saving, startSaving] = useTransition()

  function save() {
    if (draft === null) return
    startSaving(async () => {
      const error = await saveSummary(draft)
      if (error) toast(error)
      else setDraft(null)
    })
  }

  const label = (
    <h2 className="text-[13px] leading-[18px] font-semibold tracking-[1.2px] text-text-correction uppercase">Your voice profile</h2>
  )

  // Not made yet: say what will appear here.
  if (!profile) {
    return (
      <aside className="flex w-full flex-col lg:w-[374px] lg:shrink-0">
        <div className="pt-2.5">{label}</div>
        <p className="mt-[36px] font-serif text-[32px] leading-[42px] text-foreground sm:text-[39px] sm:leading-[51px]">
          {analysing ? "Making your profile…" : "Not made yet"}
        </p>
        <p className="mt-4 text-[15px] leading-[21px] text-muted-foreground">
          Add a few texts or tell Rätta how you’d like to sound. Your profile will appear here.
        </p>
      </aside>
    )
  }

  return (
    <aside aria-busy={analysing} className={cn("flex w-full flex-col transition-opacity lg:w-[374px] lg:shrink-0", analysing && "opacity-60")}>
      <div className="flex items-center gap-6 pt-2.5">
        <div className="flex-1">{label}</div>
        {draft === null && (
          <>
            <button
              type="button"
              onClick={() => setDraft(profile.summary)}
              className="rounded-sm text-sm leading-[19px] font-semibold text-text-correction underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Edit
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() =>
                startDeleting(async () => {
                  try {
                    await deleteVoice()
                    toast("Your voice profile was deleted.")
                  } catch {
                    toast("Couldn't delete. Please try again.")
                  }
                })
              }
              className="rounded-sm text-sm leading-[19px] text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Delete
            </button>
          </>
        )}
      </div>
      {draft === null ? (
        <p className="mt-[36px] border-b border-border-strong pb-[35px] font-serif text-[32px] leading-[42px] text-foreground sm:text-[39px] sm:leading-[51px]">
          “{profile.summary}”
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
          className="mt-[36px] flex flex-col gap-4 border-b border-border-strong pb-[35px]"
        >
          <label>
            <span className="sr-only">Your voice in one line</span>
            <textarea
              autoFocus
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                grow(e.target)
              }}
              onFocus={(e) => {
                grow(e.target)
                e.target.setSelectionRange(e.target.value.length, e.target.value.length)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  save()
                }
                if (e.key === "Escape") setDraft(null)
              }}
              maxLength={MAX_SUMMARY_LENGTH}
              disabled={saving}
              className="field-sizing-content w-full resize-none rounded-[5px] bg-neutral-100 px-2 font-serif text-[32px] leading-[42px] text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[39px] sm:leading-[51px]"
            />
          </label>
          <div className="flex items-center gap-4">
            <Button type="submit" size="cta" disabled={saving || !draft.trim()} className="h-10 min-w-24">
              {saving && <Spinner />}
              {saving ? "Saving…" : "Save"}
            </Button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setDraft(null)}
              className="rounded-sm px-2 text-sm leading-[19px] text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <label className="mt-8 flex cursor-pointer items-center gap-4">
        <span className="flex min-w-0 flex-1 flex-col gap-[7px]">
          <span className="text-base leading-[22px] font-semibold text-foreground">Use as “Like me”</span>
          <span className="text-[15px] leading-[21px] text-muted-foreground">Default tone when correcting texts</span>
        </span>
        <Switch
          size="lg"
          checked={likeMe}
          onCheckedChange={(on) => {
            setLikeMe(on)
            setLikeMeDefault(on).catch(() => {
              setLikeMe(!on)
              toast("Couldn't save. Please try again.")
            })
          }}
        />
      </label>
    </aside>
  )
}
