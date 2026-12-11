import { RattaApp } from "@/components/ratta/ratta-app"
import { SiteHeader } from "@/components/ratta/site-header"
import { getCurrentUser } from "@/lib/auth"
import { getVoiceProfile } from "@/lib/voice"

export default function Home() {
  return <RattaApp header={<SiteHeader />} start={startState()} />
}

/** Whether someone is logged in (unlocks "Like me"), and "like-me" as the tone when My voice's "Use as Like me" is on. */
async function startState() {
  const [user, profile] = await Promise.all([
    getCurrentUser().catch(() => null),
    getVoiceProfile().catch(() => null),
  ])
  return { loggedIn: user !== null, tone: profile?.likeMeDefault ? ("like-me" as const) : null }
}
