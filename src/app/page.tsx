import { RattaApp } from "@/components/ratta/ratta-app"
import { SiteHeader } from "@/components/ratta/site-header"
import { getVoiceProfile } from "@/lib/voice"

export default function Home() {
  return <RattaApp header={<SiteHeader />} startTone={likeMeIfDefault()} />
}

/** "like-me" when My voice's "Use as Like me" is on, else null (also when logged out). */
async function likeMeIfDefault() {
  const profile = await getVoiceProfile().catch(() => null)
  return profile?.likeMeDefault ? ("like-me" as const) : null
}
