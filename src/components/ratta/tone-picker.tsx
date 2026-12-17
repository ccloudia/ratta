"use client"

import { useRouter } from "next/navigation"

import { Icon } from "@/components/ratta/icon"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
} from "@/components/ui/select"
import type { Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

/**
 * Each tone with a one-line description in plain words (F10 in the
 * 2026-12-06 critique); the descriptions follow TONE_INSTRUCTIONS in
 * lib/correction/openai-correct.ts. "Like me" is last: it's locked until
 * profiles exist.
 */
export const TONE_OPTIONS: {
  tone: Tone
  label: string
  description: string
  requiresLogin?: boolean
}[] = [
  // The starting tone when logged out. Was "My tone", too close to "Like me" (user's call, 2026-12-17).
  { tone: "original", label: "Unchanged", description: "Just corrections, in your own tone" },
  { tone: "neutral", label: "Neutral", description: "Plain, everyday Swedish" },
  { tone: "warm", label: "Warm", description: "Friendly, as to a colleague you like" },
  { tone: "professional", label: "Professional", description: "Polished, for work email" },
  // The default once logged in; without a My voice profile it fixes only mistakes.
  { tone: "like-me", label: "Like me", description: "Learns from your past texts", requiresLogin: true },
]

type TonePickerProps = {
  value: Tone
  onChange: (tone: Tone) => void
  /** `field`: "Tone: My tone" on the writing screen. `chip`: the smaller "Tone: My tone" on results. */
  variant?: "field" | "chip"
  isLoggedIn?: boolean
  disabled?: boolean
  /** Which way the menu opens; "top" when the picker sits at the bottom of the screen. */
  menuSide?: "top" | "bottom"
  className?: string
}

/*
 * ui/select restyled to the Figma menu: Figma chevron/check icons, a "Log in"
 * tag on locked tones, and a menu that drops below the trigger.
 */
export function TonePicker({
  value,
  onChange,
  variant = "field",
  isLoggedIn = false,
  disabled,
  menuSide = "bottom",
  className,
}: TonePickerProps) {
  const router = useRouter()
  const current = TONE_OPTIONS.find((option) => option.tone === value)
  const isField = variant === "field"

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (!next) return
        // Logged out, "Like me" isn't a dead end: it opens log in (critique F21); the text waits in this tab (F22).
        if (TONE_OPTIONS.some((option) => option.tone === next && option.requiresLogin) && !isLoggedIn) router.push("/login")
        else onChange(next as Tone)
      }}
      disabled={disabled}
    >
      <SelectTrigger
        size={isField ? "default" : "sm"}
        aria-label={`Tone: ${current?.label}`}
        icon={
          <Icon
            name={isField ? "chevron-14" : "chevron"}
            className="transition-transform in-data-popup-open:rotate-180"
          />
        }
        className={cn(
          "shrink-0 cursor-pointer justify-start disabled:cursor-not-allowed disabled:opacity-60",
          isField
            ? "gap-2 border-foreground/15 bg-card pr-3 pl-3.5 text-sm hover:bg-background data-[size=default]:h-11 dark:bg-card dark:hover:bg-background"
            : // Borderless on the grey sheet; the card colour only on hover/open.
              "gap-1.5 border-transparent bg-transparent px-2.5 text-xs font-semibold text-foreground hover:bg-card data-popup-open:bg-card data-[size=sm]:h-[26px] data-[size=sm]:rounded-lg dark:bg-transparent dark:hover:bg-card",
          className
        )}
      >
        <Icon name={isField ? "sliders-16" : "sliders"} />
        {/* Both variants name the current tone (F3), so you can always see which one the suggestions use. */}
        {/* On phones the row is narrow, so the chip drops "Tone:" (F17); the aria-label keeps it. */}
        <span className={cn("font-medium text-muted-foreground", !isField && "max-sm:hidden")}>Tone:</span>
        <span className="font-semibold text-foreground">{current?.label}</span>
      </SelectTrigger>

      <SelectContent
        side={menuSide}
        align={isField ? "start" : "end"}
        sideOffset={6}
        alignItemWithTrigger={false}
        className="w-72 rounded-[14px] border border-foreground/8 p-1.5 shadow-[0px_2px_6px_0px_rgba(0,0,0,0.06),0px_20px_44px_-8px_rgba(20,20,26,0.16)] ring-0"
      >
        {TONE_OPTIONS.map((option) => {
          const locked = option.requiresLogin && !isLoggedIn
          return [
            // The locked tone sits apart, below a line.
            option.requiresLogin && <SelectSeparator key={`${option.tone}-separator`} className="my-1" />,
            <SelectItem
              key={option.tone}
              value={option.tone}
              indicator={<Icon name="check" />}
              className="cursor-pointer py-2 pr-10 pl-3 text-foreground not-last:mb-0.5 focus:bg-background focus:text-foreground not-data-[variant=destructive]:focus:**:text-inherit data-disabled:pointer-events-auto data-disabled:cursor-not-allowed data-disabled:opacity-100 data-highlighted:bg-background data-selected:bg-background"
            >
              <span className="flex flex-col gap-0.5">
                <span className={cn("font-medium", locked && "text-muted-foreground")}>
                  {option.label}
                  {locked && (
                    <Badge className="absolute top-1/2 right-3 h-auto -translate-y-1/2 rounded-sm bg-background px-[7px] py-[3px] text-[11px] font-semibold text-muted-foreground">
                      Needs login
                    </Badge>
                  )}
                </span>
                <span className="text-xs font-normal text-muted-foreground">{option.description}</span>
              </span>
            </SelectItem>,
          ]
        })}
      </SelectContent>
    </Select>
  )
}
