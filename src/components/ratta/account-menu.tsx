"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { logOut } from "@/app/login/actions"
import { DRAFT_KEY, RESULT_KEY, STARTED_KEY } from "@/hooks/use-correction"

/** The round avatar in the logged-in header (Figma "Avatar"): the email's first letter in the logo's Bricolage, opening a small account menu. */
export function AccountMenu({ email }: { email: string }) {
  /** A full page load, so no text or page of theirs stays behind for the next person. */
  async function leave() {
    await logOut()
    sessionStorage.removeItem(DRAFT_KEY)
    sessionStorage.removeItem(RESULT_KEY)
    localStorage.removeItem(STARTED_KEY) // back to the welcome page (user's call, 2026-12-17)
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the full load is the point
    window.location.assign("/")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-logged-in
        aria-label="Account"
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface-avatar font-logo text-lg leading-none font-extrabold [-webkit-text-stroke:0.6px_currentColor] text-brand outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {email.charAt(0).toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate" title={email}>
            {email}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer" onClick={leave}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
