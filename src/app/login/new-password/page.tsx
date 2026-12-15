import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { NewPasswordForm } from "@/components/ratta/auth-form"
import { AuthLayout } from "@/components/ratta/auth-layout"
import { getCurrentUser } from "@/lib/auth"

export const metadata: Metadata = {
  title: "New password · Rätta",
}

/** Where a "reset your password" link lands (via /auth/confirm). Same layout as /login. */
export default function NewPasswordPage() {
  return (
    <AuthLayout>
      {/* Reads the session at request time. */}
      <Suspense>
        <NewPassword />
      </Suspense>
    </AuthLayout>
  )
}

/** The reset link logs people in; without that there's no password to change. */
async function NewPassword() {
  if (!(await getCurrentUser())) redirect("/login?reset=failed")
  return <NewPasswordForm />
}
