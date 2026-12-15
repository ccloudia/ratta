import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleCheckIcon,
  CircleXIcon,
  CopyIcon,
  CornerDownLeftIcon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
  PlusIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
  Trash2Icon,
  UploadIcon,
  UserIcon,
  XIcon,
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
  plus: { icon: PlusIcon, size: 14, sizeClass: "size-3.5" },
  "copy-16": { icon: CopyIcon, size: 16, sizeClass: "size-4" },
  "arrow-up": { icon: ArrowUpIcon, size: 18, sizeClass: "size-[18px]" },
  "arrow-left": { icon: ArrowLeftIcon, size: 16, sizeClass: "size-4" },
  "arrow-right": { icon: ArrowRightIcon, size: 16, sizeClass: "size-4" },
  enter: { icon: CornerDownLeftIcon, size: 16, sizeClass: "size-4" },
  check: { icon: CheckIcon, size: 14, sizeClass: "size-3.5" },
  "check-16": { icon: CheckIcon, size: 16, sizeClass: "size-4" },
  /* Figma "Authentication / Password": show / hide password, 24px. */
  eye: { icon: EyeIcon, size: 24, sizeClass: "size-6" },
  "eye-off": { icon: EyeOffIcon, size: 24, sizeClass: "size-6" },
  /* Figma "Practice / Word order": the right / wrong cue on the gap, and Try again. */
  "circle-check": { icon: CircleCheckIcon, size: 24, sizeClass: "size-6" },
  "circle-x": { icon: CircleXIcon, size: 24, sizeClass: "size-6" },
  retry: { icon: RotateCcwIcon, size: 24, sizeClass: "size-6" },
  info: { icon: InfoIcon, size: 14, sizeClass: "size-3.5" },
  user: { icon: UserIcon, size: 18, sizeClass: "size-[18px]" },
  upload: { icon: UploadIcon, size: 22, sizeClass: "size-[22px]" },
  remove: { icon: XIcon, size: 14, sizeClass: "size-3.5" },
  lock: { icon: LockIcon, size: 14, sizeClass: "size-3.5" },
  trash: { icon: Trash2Icon, size: 14, sizeClass: "size-3.5" },
  "trash-18": { icon: Trash2Icon, size: 18, sizeClass: "size-[18px]" },
} satisfies Record<
  string,
  { icon: LucideIcon; size: number; sizeClass: string }
>

export type IconName = keyof typeof ICONS

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const { icon: LucideIcon, size, sizeClass } = ICONS[name]
  return (
    <LucideIcon
      aria-hidden
      size={size}
      // The size class also stops shadcn's "[&_svg]:size-4" defaults in
      // Button, Alert and Select from resizing the icon.
      className={cn("shrink-0", sizeClass, className)}
    />
  )
}
