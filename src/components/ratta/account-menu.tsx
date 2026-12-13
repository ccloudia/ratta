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

/** The round avatar in the logged-in header (Figma "Avatar"): the email's first letter in the logo's Bricolage, opening a small account menu. */
export function AccountMenu({ email }: { email: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-logged-in
        aria-label="Account"
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface-avatar font-heading text-lg leading-none font-extrabold [-webkit-text-stroke:0.6px_currentColor] text-brand outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
        <DropdownMenuItem className="cursor-pointer" onClick={() => logOut()}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
