"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteVoice, saveVoice, setLikeMeDefault } from "@/app/personalize/actions"
import { Icon } from "@/components/ratta/icon"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

// Client copies of the limits in lib/voice.ts (that file is server-only).
const MAX_TEXTS = 20
const MAX_TEXT_LENGTH = 20_000
const MAX_DESCRIPTION_LENGTH = 1_000

type VoiceText = { name: string; text: string }
type Profile = {
  texts: VoiceText[]
  description: string
  summary: string
  habits: string[]
  likeMeDefault: boolean
}

const CARD = "rounded-[20px] bg-card shadow-[0px_6px_24px_0px_rgba(0,0,0,0.06)]"

function words(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

/** My voice (Figma "Logged in – Personalize / My voice"). */
export function Voice({ profile }: { profile: Profile | null }) {
  const [texts, setTexts] = useState<VoiceText[]>(profile?.texts ?? [])
  const [description, setDescription] = useState(profile?.description ?? "")
  const [analysing, startAnalysing] = useTransition()

  function addTexts(added: VoiceText[]) {
    const kept = added.filter((t) => t.text.trim() && t.text.length <= MAX_TEXT_LENGTH)
    if (added.some((t) => t.text.length > MAX_TEXT_LENGTH)) toast("Texts can be up to 20,000 characters. Split longer ones up.")
    if (texts.length + kept.length > MAX_TEXTS) toast(`You can add up to ${MAX_TEXTS} texts.`)
    setTexts([...texts, ...kept].slice(0, MAX_TEXTS))
  }

  // "Paste text": a paste anywhere on the page, outside the description field, adds a text.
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">My voice</h1>
        <p className="text-base leading-normal text-muted-foreground">Teach Rätta how you write. It shapes the “Like me” tone.</p>
      </div>

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
          <section className={cn(CARD, "flex flex-col gap-4 p-6")}>
            <StepTitle title="Texts you’ve written" subtitle="Emails, messages and posts you’ve written yourself, preferably in Swedish" />
            <Dropzone onAdd={addTexts} />
            {texts.length > 0 && (
              <ul className="flex flex-col">
                {texts.map((t, i) => (
                  <li key={i} className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{t.name}</p>
                    <p className="shrink-0 text-xs text-muted-foreground">{words(t.text).toLocaleString("en")} words</p>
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

          <section className={cn(CARD, "flex flex-col gap-4 p-6")}>
            <StepTitle title="Describe your writing in your own words" subtitle="There are no wrong answers. Write the way you speak." />
            <label className="flex flex-col gap-3.5 rounded-2xl border border-foreground/15 bg-card px-[18px] pt-4 pb-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
              <span className="sr-only">Describe your writing</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={MAX_DESCRIPTION_LENGTH}
                rows={2}
                placeholder="For example: I keep things short, use exclamation marks and mix in English words."
                className="field-sizing-content min-h-[46px] resize-none bg-transparent text-[15px] leading-[1.55] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <span className="text-xs text-muted-foreground">
                {description.length.toLocaleString("en")} / {MAX_DESCRIPTION_LENGTH.toLocaleString("en")}
              </span>
            </label>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon name="lock" />
              Only used for your profile. Delete anytime.
            </p>
            <Button size="cta" disabled={!canAnalyse} onClick={analyse} className="rounded-xl pr-[18px] pl-5">
              {analysing && <Spinner />}
              {analysing ? "Analysing…" : profile ? "Analyse again" : "Analyse my voice"}
            </Button>
          </div>
        </div>

        <ProfileCard profile={profile} analysing={analysing} />
      </div>
    </div>
  )
}

function StepTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h2 className="font-sans text-base font-semibold text-foreground">{title}</h2>
      <p className="text-[13px] text-muted-foreground">{subtitle}</p>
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
      className={cn(
        "flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-foreground/20 bg-muted py-4 outline-none hover:border-foreground/35 focus-visible:ring-3 focus-visible:ring-ring/50",
        over && "border-foreground/40 bg-accent"
      )}
    >
      <Icon name="upload" className="text-foreground" />
      <span className="text-sm font-medium text-foreground">Drop files here or paste text</span>
      <span className="text-xs whitespace-pre text-muted-foreground">{`.txt  ·  max ${MAX_TEXTS} texts`}</span>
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

function ProfileCard({ profile, analysing }: { profile: Profile | null; analysing: boolean }) {
  const [likeMe, setLikeMe] = useState(profile?.likeMeDefault ?? true)
  const [deleting, startDeleting] = useTransition()

  const label = <p className="text-[11px] font-bold tracking-[0.1em] text-brand">YOUR VOICE PROFILE</p>

  // Not analysed yet: say what will appear here.
  if (!profile) {
    return (
      <aside className={cn(CARD, "flex w-full shrink-0 flex-col gap-4 px-[26px] pt-[26px] pb-6 lg:w-[340px]")}>
        {label}
        <p className="font-heading text-2xl leading-[1.2] font-bold tracking-[-0.01em] text-foreground">
          {analysing ? "Reading your texts…" : "Not analysed yet"}
        </p>
        <p className="text-xs leading-[1.45] text-muted-foreground">
          Add a few texts or describe how you write, then analyse. Your profile will appear here.
        </p>
      </aside>
    )
  }

  return (
    <aside
      aria-busy={analysing}
      className={cn(CARD, "flex w-full shrink-0 flex-col gap-4 px-[26px] pt-[26px] pb-6 transition-opacity lg:w-[340px]", analysing && "opacity-60")}
    >
      <div className="flex items-center justify-between">
        {label}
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
          className="rounded-sm text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Delete
        </button>
      </div>
      <p className="font-heading text-2xl leading-[1.2] font-bold tracking-[-0.01em] text-foreground">“{profile.summary}”</p>
      <label className="flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[13px] font-semibold text-foreground">Use as “Like me”</span>
          <span className="text-xs text-muted-foreground">Default tone when correcting texts</span>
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
