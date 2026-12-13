import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthForm } from "@/components/ratta/auth-form"
import { AuthLayout } from "@/components/ratta/auth-layout"

export const metadata: Metadata = {
  title: "Log in · Rätta",
}

export default function LoginPage() {
  return (
    <AuthLayout>
      {/* The form reads ?confirm=failed from the URL, which happens at request time. */}
      <Suspense>
        <AuthForm />
      </Suspense>
    </AuthLayout>
  )
}
