import {
  ArrowLeftIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleIcon,
  CopyIcon,
  InfoIcon,
  SlidersHorizontalIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * Every icon in Rätta comes from Lucide (https://lucide.dev/icons/, user's
 * call, 2026-12-03). Each name maps to one Lucide icon at the size of the
 * Figma icon it replaces. Lucide's stroke is 2 on a 24px grid, which at these
 * sizes matches the Figma icons' ~1.2px stroke. Icons take the text colour
 * (`currentColor`), so set it with a text-* class on the icon or its parent.
 */
const ICONS = {
  sliders: { icon: SlidersHorizontalIcon, size: 14, sizeClass: "size-3.5" },
  "sliders-16": { icon: SlidersHorizontalIcon, size: 16, sizeClass: "size-4" },
  chevron: { icon: ChevronDownIcon, size: 12, sizeClass: "size-3" },
  "chevron-14": { icon: ChevronDownIcon, size: 14, sizeClass: "size-3.5" },
  copy: { icon: CopyIcon, size: 14, sizeClass: "size-3.5" },
  "copy-16": { icon: CopyIcon, size: 16, sizeClass: "size-4" },
  "arrow-up": { icon: ArrowUpIcon, size: 18, sizeClass: "size-[18px]" },
  "arrow-left": { icon: ArrowLeftIcon, size: 16, sizeClass: "size-4" },
  check: { icon: CheckIcon, size: 14, sizeClass: "size-3.5" },
  "check-16": { icon: CheckIcon, size: 16, sizeClass: "size-4" },
  info: { icon: InfoIcon, size: 14, sizeClass: "size-3.5" },
  /** The burgundy bullet in front of each feedback row. */
  dot: {
    icon: CircleIcon,
    size: 6,
    sizeClass: "size-1.5",
    className: "fill-current stroke-0 text-text-correction",
  },
} satisfies Record<
  string,
  { icon: LucideIcon; size: number; sizeClass: string; className?: string }
>

export type IconName = keyof typeof ICONS

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const { icon: LucideIcon, size, sizeClass, ...rest } = ICONS[name]
  return (
    <LucideIcon
      aria-hidden
      size={size}
      // The size class also stops shadcn's "[&_svg]:size-4" defaults in
      // Button, Alert and Select from resizing the icon.
      className={cn("shrink-0", sizeClass, "className" in rest && rest.className, className)}
    />
  )
}
