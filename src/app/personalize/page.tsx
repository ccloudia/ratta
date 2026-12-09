import type { Metadata } from "next"

import { ComingSoon } from "@/components/ratta/coming-soon"

export const metadata: Metadata = {
  title: "My voice · Rätta",
}

export default function PersonalizePage() {
  return <ComingSoon section="personalize" title="My voice" lead="Teach Rätta how you write. It shapes the “Like me” tone." />
}
