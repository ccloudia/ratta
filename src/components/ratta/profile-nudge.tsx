import { Alert, AlertDescription } from "@/components/ui/alert"

export function ProfileNudge({
  message = "To save all feedback create a profile",
}: {
  message?: string
}) {
  return (
    // A standing hint, not an urgent message: role="note" instead of Alert's role="alert".
    <Alert
      role="note"
      className="w-fit rounded-[10px] border-0 bg-action-primary/25 py-[7px] pr-3.5 pl-2.5"
    >
      <AlertDescription className="text-[13px] font-medium text-lime-700">{message}</AlertDescription>
    </Alert>
  )
}
