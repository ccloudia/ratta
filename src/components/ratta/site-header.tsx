import { Button } from "@/components/ui/button"

export function SiteHeader() {
  return (
    <header className="relative z-10 flex items-center justify-between px-6 pt-8 sm:px-12">
      <span className="font-heading text-[34px] leading-none font-extrabold tracking-[-0.04em] text-brand">
        rätta
      </span>
      {/* TODO: no auth yet */}
      <Button variant="ghost" className="h-auto bg-card px-4.5 py-2.5 font-semibold hover:bg-card/80">
        Log in
      </Button>
    </header>
  )
}
