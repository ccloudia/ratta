"use client"

import Image from "next/image"
import { useEffect, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { saveVoice, setLikeMeDefault } from "@/app/personalize/actions"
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
  likeMeDefault: boolean
}

/** Lora section heading, as on Learn. */
const HEADING = "font-serif text-[28px] leading-[38px] font-normal text-foreground"
// Between 1024 and 1136px one of the two wraps: both take two lines, so the boxes stay level.
const SUB = "text-[15px] leading-[21px] text-muted-foreground lg:max-[1136px]:min-h-[42px]"

/** Two equal columns on desktop, stacked below 1024px (user's call, 2026-12-15). */
const COLUMNS = "grid gap-x-14 lg:grid-cols-2"
/** Samples shown before "Show all". */
const SHOWN_TEXTS = 3

function words(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

/**
 * My voice: instructions and writing samples side by side, instructions first
 * because they're quicker to give (user's call, 2026-12-15; Figma 494:957 has
 * one column). Saved as they are; no generated profile to show.
 */
export function Voice({ profile }: { profile: Profile | null }) {
  const [texts, setTexts] = useState<VoiceText[]>(profile?.texts ?? [])
  const [description, setDescription] = useState(profile?.description ?? "")
  const [saving, startSaving] = useTransition()
  const [showAll, setShowAll] = useState(false)

  function addTexts(added: VoiceText[]) {
    const kept = added.filter((t) => t.text.trim() && t.text.length <= MAX_TEXT_LENGTH)
    if (added.some((t) => t.text.length > MAX_TEXT_LENGTH)) toast("Texts can be up to 20,000 characters. Split longer ones up.")
    if (texts.length + kept.length > MAX_TEXTS) toast(`You can add up to ${MAX_TEXTS} texts.`)
    setTexts([...texts, ...kept].slice(0, MAX_TEXTS))
  }

  /** Adds a pasted text and says so, with Undo: a paste can be a slip. */
  function addPasted(pasted: string) {
    const text = pasted.trim()
    if (!text) return
    const first = text.split(/\s+/).slice(0, 6).join(" ")
    const added = { name: words(text) > 6 ? `${first}…` : first, text }
    addTexts([added])
    if (text.length > MAX_TEXT_LENGTH || texts.length >= MAX_TEXTS) return
    toast("Text added", { action: { label: "Undo", onClick: () => setTexts((current) => current.filter((t) => t !== added)) } })
  }

  function remove(index: number) {
    const removed = texts[index]
    setTexts((current) => current.filter((t) => t !== removed))
    toast("Text removed", { action: { label: "Undo", onClick: () => setTexts((current) => current.toSpliced(index, 0, removed)) } })
  }

  // A paste anywhere on the page, outside the instructions field, adds a text.
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const target = event.target as HTMLElement
      if (target.closest("textarea, input, [contenteditable]")) return
      addPasted(event.clipboardData?.getData("text/plain") ?? "")
    }
    document.addEventListener("paste", onPaste)
    return () => document.removeEventListener("paste", onPaste)
  })

  function save() {
    const clearing = texts.length === 0 && !description.trim()
    toast.dismiss() // an Undo from before the save would no longer work
    startSaving(async () => {
      const error = await saveVoice(texts, description)
      toast(error ?? (clearing ? "Your voice was cleared." : "Your voice is saved."))
    })
  }

  // Save only what changed; with everything removed, saving clears the voice.
  const changed = JSON.stringify([texts, description]) !== JSON.stringify([profile?.texts ?? [], profile?.description ?? ""])
  const canSave = changed && !saving

  // Moving between pages keeps unsaved work (React Activity); closing or reloading asks first.
  useEffect(() => {
    if (!changed) return
    const ask = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", ask)
    return () => window.removeEventListener("beforeunload", ask)
  }, [changed])

  return (
    <div className="mx-auto flex w-full max-w-[1104px] flex-col">
      <VoiceHeading />

      <div className="flex animate-arrive flex-col pt-8">
        <div className={cn(COLUMNS, "gap-y-12")}>
          <section aria-labelledby="voice-instructions" className="flex min-w-0 flex-col">
            <h2 id="voice-instructions" className={HEADING}>
              How would you like to sound?
            </h2>
            <p className={cn(SUB, "mt-[9px]")}>Your instructions take priority over your writing samples.</p>
            {/* The white box from Write and results, as tall as the drop area beside it. */}
            <label className="mt-[22px] block h-[200px] cursor-text rounded-[16px] border border-border-default bg-surface-card p-5 shadow-[0px_4px_16px_0px_#2e24140a] transition-colors duration-(--motion-fast) focus-within:border-border-writing sm:p-6">
              <span className="sr-only">Your instructions</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={MAX_DESCRIPTION_LENGTH}
                aria-describedby="voice-count"
                placeholder="Keep it short and cheerful!"
                className="block size-full resize-none bg-transparent font-serif text-[23px] leading-8 text-foreground caret-action-primary outline-none placeholder:text-muted-foreground"
              />
            </label>
            <p id="voice-count" className="mt-3 self-end text-[13px] leading-[19px] text-muted-foreground tabular-nums">
              {description.length.toLocaleString("en")} / {MAX_DESCRIPTION_LENGTH.toLocaleString("en")}
            </p>
          </section>

          <section aria-labelledby="voice-samples" className="flex min-w-0 flex-col">
            <h2 id="voice-samples" className={HEADING}>
              Writing samples
            </h2>
            <p className={cn(SUB, "mt-[9px]")}>Add emails, messages or posts you’ve written, preferably in Swedish.</p>
            <Dropzone onAdd={addTexts} />
            {/* Touch screens have no paste shortcut, so they get a button. */}
            <button
              type="button"
              onClick={() =>
                navigator.clipboard
                  .readText()
                  .then(addPasted)
                  .catch(() => toast("Couldn’t paste. Allow pasting in your browser and try again."))
              }
              className="mt-1 hidden min-h-11 w-fit cursor-pointer items-center self-center rounded-sm px-3 text-[15px] font-semibold text-text-correction outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:inline-flex"
            >
              Paste text
            </button>
            <p className="mt-3 flex items-center gap-2 text-sm leading-[19px] text-muted-foreground">
              <Icon name="lock" />
              Only used for your “Like me” tone. Remove it anytime.
            </p>
            {texts.length > 0 && (
              <ul className="mt-3 flex flex-col">
                {/* Newest first, so a text you just added is always in view. */}
                {texts
                  .map((t, i) => (
                    <li key={i} className="flex items-center gap-3 border-b border-border-strong py-3">
                      <p className="min-w-0 flex-1 truncate text-[15px] text-foreground">{t.name}</p>
                      <p className="shrink-0 text-[13px] text-muted-foreground">{words(t.text).toLocaleString("en")} {words(t.text) === 1 ? "word" : "words"}</p>
                      <button
                        type="button"
                        aria-label={`Remove ${t.name}`}
                        onClick={() => remove(i)}
                        className="-m-1 rounded-sm p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <Icon name="remove" />
                      </button>
                    </li>
                  ))
                  .reverse()
                  .slice(0, showAll ? undefined : SHOWN_TEXTS)}
              </ul>
            )}
            {texts.length > SHOWN_TEXTS && (
              <button
                type="button"
                aria-expanded={showAll}
                onClick={() => setShowAll(!showAll)}
                className="mt-3 w-fit cursor-pointer rounded-sm text-[15px] leading-[22px] font-semibold text-text-correction outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:py-2.5"
              >
                {showAll ? "Show fewer" : `Show all ${texts.length}`}
              </button>
            )}
          </section>
        </div>

        <div className={cn(COLUMNS, "mt-8 items-center gap-y-6 border-t border-border-strong pt-7")}>
          {profile && <LikeMeSwitch on={profile.likeMeDefault} />}
          <Button size="cta" disabled={!canSave} onClick={save} className="h-[46px] min-w-[176px] justify-self-end lg:col-start-2">
            {saving && <Spinner />}
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  )
}

function VoiceHeading() {
  return (
    <header className="flex flex-col gap-[11px] border-b border-border-strong pb-[30px]">
      <div className="relative w-fit">
        <h1 className="font-serif text-[40px] leading-[56px] font-normal text-foreground sm:text-[56px] sm:leading-[76px]">Personalize</h1>
        {/* The quotation-mark print beside the title (Figma 560:972). Not on phones, like the book on Learn. */}
        <Image
          src="/art/personalize-quote.png"
          alt=""
          aria-hidden
          priority
          width={68}
          height={66}
          className="pointer-events-none absolute top-1 left-[calc(100%+24px)] max-w-none max-sm:hidden"
        />
      </div>
      <p className="text-[17px] leading-[23px] text-muted-foreground">
        Share writing samples, give instructions or do both to shape your “Like me” tone.
      </p>
    </header>
  )
}

/** While the voice loads: the real headings, with grey lines where the form will be. */
export function VoiceSkeleton() {
  const line = "rounded-full bg-foreground/7 motion-safe:animate-pulse"
  return (
    <div aria-busy className="mx-auto flex w-full max-w-[1104px] flex-col">
      <VoiceHeading />
      <div className={cn(COLUMNS, "animate-late gap-y-12 pt-8")}>
        {["border-solid", "border-dashed"].map((box) => (
          <div key={box}>
            <div className={cn(line, "mt-2 h-6 w-64 max-w-full")} />
            <div className={cn(line, "mt-5 h-3 w-[70%]")} />
            <div className={cn("mt-[26px] h-[200px] rounded-[16px] border border-border-strong", box)} />
          </div>
        ))}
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
      // Figma "Drop area": a dashed frame on the paper, as tall as the instructions beside it on desktop.
      className={cn(
        "mt-[22px] flex h-[124px] lg:h-[200px] w-full cursor-pointer flex-col items-center justify-center rounded-[16px] border border-dashed border-border-strong outline-none transition-colors hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50",
        over && "border-foreground/40 bg-surface-highlight/50"
      )}
    >
      <Icon name="upload" className="text-foreground" />
      <span className="mt-2 text-base leading-[22px] font-semibold text-text-correction">
        <span className="pointer-coarse:hidden">Drop files here or paste text</span>
        <span className="hidden pointer-coarse:inline">Choose files</span>
      </span>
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

/** "Use as Like me": start corrections in the "Like me" tone. Shown once something is saved. */
function LikeMeSwitch({ on }: { on: boolean }) {
  const [likeMe, setLikeMe] = useState(on)
  return (
    <label className="flex cursor-pointer items-center gap-4">
      <span className="flex min-w-0 flex-1 flex-col gap-[7px]">
        <span className="text-base leading-[22px] font-semibold text-foreground">Use as “Like me”</span>
        <span className="text-[15px] leading-[21px] text-muted-foreground">Default tone when correcting texts</span>
      </span>
      <Switch
        size="lg"
        checked={likeMe}
        onCheckedChange={(next) => {
          setLikeMe(next)
          setLikeMeDefault(next).catch(() => {
            setLikeMe(!next)
            toast("Couldn't save. Please try again.")
          })
        }}
      />
    </label>
  )
}
