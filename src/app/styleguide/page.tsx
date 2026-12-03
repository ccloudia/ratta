import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Styleguide } from "./styleguide"

export const metadata: Metadata = {
  title: "Styleguide · Rätta",
  robots: { index: false, follow: false },
}

// Dev-only: production builds serve a 404 for this route.
export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <Styleguide />
}
