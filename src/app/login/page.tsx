import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthForm } from "@/components/ratta/auth-form"
import { BackgroundArt } from "@/components/ratta/background-art"
import { SiteHeader } from "@/components/ratta/site-header"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Log in · Rätta",
}

export default function LoginPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col">
      <BackgroundArt />
      <SiteHeader showAccount={false} />
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pt-8 pb-16 sm:px-6 sm:pb-[162px]">
        <Card className="w-full max-w-[460px] rounded-[28px] px-6 py-8 shadow-[0px_6px_24px_0px_rgba(20,20,26,0.06)] ring-0 sm:px-12 sm:py-12">
          {/* The form reads ?confirm=failed from the URL, which happens at request time. */}
          <Suspense>
            <AuthForm />
          </Suspense>
        </Card>
      </main>
    </div>
  )
}
