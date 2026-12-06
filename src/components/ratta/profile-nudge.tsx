import { Icon } from "@/components/ratta/icon"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function ProfileNudge({
  message = "To save all feedback log in",
}: {
  message?: string
}) {
  return (
    // A standing hint, not an urgent message: role="note" instead of Alert's role="alert".
    <Alert
      role="note"
      className="flex w-fit items-center gap-1.5 *:[svg]:translate-y-0 rounded-[10px] border-0 bg-action-primary/25 py-[7px] pr-3.5 pl-2.5 text-lime-700"
    >
      <Icon name="info" />
      <AlertDescription className="text-[13px] font-medium text-lime-700">{message}</AlertDescription>
    </Alert>
  )
}
