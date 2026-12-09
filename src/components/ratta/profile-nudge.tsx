import { Icon } from "@/components/ratta/icon"
import { cn } from "@/lib/utils"

/**
 * A quiet note that logging in saves feedback. Plain muted text, not a lime
 * box, so it doesn't look like a button or compete with the work (F16 in the
 * 2026-12-06 critique). Not a link yet: there's no login to go to.
 */
export function ProfileNudge({
  message = "Log in to save this feedback",
  className,
}: {
  message?: string
  className?: string
}) {
  return (
    // A standing hint, not an urgent message.
    // Hidden when logged in: the header then holds the account menu (`data-logged-in`).
    <p role="note" className={cn("flex w-fit items-center gap-1.5 text-[13px] text-muted-foreground", className, "group-has-data-logged-in/app:hidden!")}>
      <Icon name="info" />
      {message}
    </p>
  )
}
