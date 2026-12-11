import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"

import { BackgroundArt } from "@/components/ratta/background-art"
import { SiteHeader } from "@/components/ratta/site-header"
import { Voice } from "@/components/ratta/voice"
import { getCurrentUser } from "@/lib/auth"
import { getVoiceProfile } from "@/lib/voice"

export const metadata: Metadata = {
  title: "My voice · Rätta",
}

export default function PersonalizePage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col">
      <BackgroundArt />
      <SiteHeader current="personalize" />
      <main className="relative z-10 flex-1 px-6 pt-10 pb-16 sm:px-12">
        {/* Reads the session at request time. */}
        <Suspense>
          <VoiceForUser />
        </Suspense>
      </main>
    </div>
  )
}

async function VoiceForUser() {
  if (!(await getCurrentUser())) redirect("/login")
  const profile = await getVoiceProfile()
  // Keyed so a new analysis or a delete resets the form to what was saved;
  // the "Use as Like me" switch leaves unsaved edits alone.
  const key = JSON.stringify(profile && { ...profile, likeMeDefault: undefined })
  return <Voice key={key} profile={profile} />
}
