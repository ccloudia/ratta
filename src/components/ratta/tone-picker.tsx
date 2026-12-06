"use client"

import { Icon } from "@/components/ratta/icon"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import type { Tone } from "@/lib/correction/types"
import { cn } from "@/lib/utils"

export const TONE_OPTIONS: { tone: Tone; label: string; requiresLogin?: boolean }[] = [
  { tone: "original", label: "Original" },
  { tone: "like-me", label: "Like me", requiresLogin: true },
  { tone: "neutral", label: "Neutral" },
  { tone: "warm", label: "Warm" },
  { tone: "professional", label: "Professional" },
]

type TonePickerProps = {
  value: Tone
  onChange: (tone: Tone) => void
  /** `field`: "Tone: Original" on the writing screen. `chip`: "Change tone" on results. */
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
  const current = TONE_OPTIONS.find((option) => option.tone === value)
  const isField = variant === "field"

  return (
    <Select
      value={value}
      onValueChange={(next) => next && onChange(next as Tone)}
      disabled={disabled}
    >
      <SelectTrigger
        size={isField ? "default" : "sm"}
        aria-label={isField ? `Tone: ${current?.label}` : "Change tone"}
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
        {isField ? (
          <>
            <span className="font-medium text-muted-foreground">Tone:</span>
            <span className="font-semibold text-foreground">{current?.label}</span>
          </>
        ) : (
          <span>Change tone</span>
        )}
      </SelectTrigger>

      <SelectContent
        side={menuSide}
        align={isField ? "start" : "end"}
        sideOffset={6}
        alignItemWithTrigger={false}
        className="w-60 rounded-[14px] border border-foreground/8 p-1.5 shadow-[0px_2px_6px_0px_rgba(0,0,0,0.06),0px_20px_44px_-8px_rgba(20,20,26,0.16)] ring-0"
      >
        {TONE_OPTIONS.map((option) => {
          const locked = option.requiresLogin && !isLoggedIn
          return (
            <SelectItem
              key={option.tone}
              value={option.tone}
              disabled={locked}
              indicator={<Icon name="check" />}
              trailing={
                locked && (
                  <Badge className="h-auto rounded-sm bg-action-primary/40 px-[7px] py-[3px] text-[11px] font-semibold text-lime-700">
                    Log in
                  </Badge>
                )
              }
              className="cursor-pointer py-[9px] pr-10 pl-3 font-medium text-foreground not-last:mb-0.5 focus:bg-background focus:text-foreground not-data-[variant=destructive]:focus:**:text-inherit data-disabled:pointer-events-auto data-disabled:cursor-not-allowed data-disabled:opacity-100 data-highlighted:bg-background data-selected:bg-background data-selected:font-semibold"
            >
              {option.label}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
