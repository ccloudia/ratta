import Link from "next/link"

import { cn } from "@/lib/utils"

/**
 * A quiet line under the actions: "Create a profile to save these
 * corrections." (Figma). Plain text with one link, not a box.
 */
export function ProfileNudge({ className }: { className?: string }) {
  return (
    // Hidden when logged in: the header then holds the account menu (`data-logged-in`).
    <p className={cn("text-sm leading-[22px] text-muted-foreground", className, "group-has-data-logged-in/app:hidden!")}>
      <Link href="/login" className="text-text-link underline underline-offset-2 hover:decoration-2">
        Create a profile
      </Link>{" "}
      to save these corrections.
    </p>
  )
}
