import Image from "next/image"

import { cn } from "@/lib/utils"

/** Icons exported from Figma (public/icons). Each name maps to one file at its native size. */
const ICONS = {
  sliders: { file: "sliders.svg", size: 14 },
  "sliders-16": { file: "sliders-16.svg", size: 16 },
  chevron: { file: "chevron.svg", size: 12 },
  "chevron-14": { file: "chevron-14.svg", size: 14 },
  copy: { file: "copy.svg", size: 14 },
  "copy-16": { file: "copy-16.svg", size: 16 },
  "arrow-up": { file: "arrow-up.svg", size: 18 },
  check: { file: "check.svg", size: 14 },
  dot: { file: "ellipse.svg", size: 6 },
} as const

export type IconName = keyof typeof ICONS

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const { file, size } = ICONS[name]
  return (
    <Image
      src={`/icons/${file}`}
      alt=""
      aria-hidden
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0", className)}
    />
  )
}
