import type { Metadata } from "next"

import { NewPasswordForm } from "@/components/ratta/auth-form"
import { AuthLayout } from "@/components/ratta/auth-layout"

export const metadata: Metadata = {
  title: "New password · Rätta",
}

/** Where a "reset your password" link lands (via /auth/confirm). Same layout as /login. */
export default function NewPasswordPage() {
  return (
    <AuthLayout>
      <NewPasswordForm />
    </AuthLayout>
  )
}
