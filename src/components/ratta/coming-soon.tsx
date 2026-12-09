import { BackgroundArt } from "@/components/ratta/background-art"
import { SiteHeader, type Section } from "@/components/ratta/site-header"

/** Placeholder for a logged-in section that isn't built yet (Learn, Personalize). */
export function ComingSoon({ section, title, lead }: { section: Section; title: string; lead: string }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col">
      <BackgroundArt />
      <SiteHeader current={section} />
      <main className="relative z-10 flex flex-1 flex-col gap-2 px-6 pt-10 pb-16 sm:px-12 sm:pt-12">
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[42px]">{title}</h1>
        <p className="text-[15px] leading-6 text-muted-foreground">{lead}</p>
        <p className="mt-4 text-[13px] text-muted-foreground">Coming soon.</p>
      </main>
    </div>
  )
}
