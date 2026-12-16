import { RattaApp } from "@/components/ratta/ratta-app"
import { getCurrentUser } from "@/lib/auth"

export default function Home() {
  return <RattaApp start={startState()} />
}

/** Whether someone is logged in (unlocks "Like me", their starting tone). */
async function startState() {
  const user = await getCurrentUser().catch(() => null)
  return { loggedIn: user !== null, tone: user ? ("like-me" as const) : null }
}
