"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { toast } from "sonner"
import { InfoIcon, MoonIcon, PlusIcon, SunIcon, TriangleAlertIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Toaster } from "@/components/ui/sonner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

import { ramps, semanticGroups, shadcnGroups, type TokenGroup } from "./tokens"

type Theme = "light" | "dark"
const STORAGE_KEY = "styleguide-theme"

const buttonVariants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const
const buttonSizes = ["xs", "sm", "default", "lg"] as const
const badgeVariants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const

const levels = { a1: "A1 · Beginner", b1: "B1 · Intermediate", c1: "C1 · Advanced" }

// Theme store: remembers the last choice on this page (per browser).
// The server always renders light, so hydration never mismatches.
let currentTheme: Theme | null = null
const themeListeners = new Set<() => void>()

function getTheme(): Theme {
  if (currentTheme === null) {
    try {
      currentTheme = localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"
    } catch {
      currentTheme = "light"
    }
  }
  return currentTheme
}

function setTheme(theme: Theme) {
  currentTheme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {}
  themeListeners.forEach((listener) => listener())
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener)
  return () => themeListeners.delete(listener)
}

const tokenNames = [
  ...semanticGroups.flatMap((g) => g.tokens),
  ...shadcnGroups.flatMap((g) => g.tokens),
  ...ramps.flatMap((r) => r.shades.map((s) => `--color-${r.name}-${s.step}`)),
]

export function Styleguide() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "light" as const)
  const [values, setValues] = useState<Record<string, string>>({})

  // The .dark class goes on <html> so portalled UI (dialogs, toasts, menus)
  // picks it up too. It's removed again when leaving the page.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")

    // Read each token's resolved value for the swatch labels, after paint.
    const frame = requestAnimationFrame(() => {
      const styles = getComputedStyle(root)
      setValues(Object.fromEntries(tokenNames.map((n) => [n, styles.getPropertyValue(n).trim()])))
    })

    return () => {
      cancelAnimationFrame(frame)
      root.classList.remove("dark")
    }
  }, [theme])

  return (
    <div className="min-h-full bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl font-semibold text-brand">Rätta styleguide</h1>
            <span className="text-xs text-muted-foreground">dev only</span>
          </div>
          <div className="flex items-center gap-2">
            <SunIcon className="size-4 text-muted-foreground" />
            <Switch
              aria-label="Dark mode"
              checked={theme === "dark"}
              onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            />
            <MoonIcon className="size-4 text-muted-foreground" />
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-4 px-6 pb-3 text-sm">
          <a className="text-text-link hover:underline" href="#components">Components</a>
          <a className="text-text-link hover:underline" href="#semantic">Semantic tokens</a>
          <a className="text-text-link hover:underline" href="#shadcn">shadcn tokens</a>
          <a className="text-text-link hover:underline" href="#primitives">Primitives</a>
        </nav>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-10">
        {/* ----------------------------------------------------------- Components */}
        <section id="components" className="flex scroll-mt-28 flex-col gap-10">
          <SectionTitle title="Components" description="Every installed shadcn component in src/components/ui." />

          <Block title="Button" file="button.tsx">
            <div className="flex flex-col gap-4">
              {buttonVariants.map((variant) => (
                <Row key={variant} label={variant}>
                  {buttonSizes.map((size) => (
                    <Button key={size} variant={variant} size={size}>
                      {size}
                    </Button>
                  ))}
                  <Button variant={variant} size="icon" aria-label="Add">
                    <PlusIcon />
                  </Button>
                  <Button variant={variant} disabled>
                    disabled
                  </Button>
                </Row>
              ))}
            </div>
          </Block>

          <Block title="Badge" file="badge.tsx">
            <Row>
              {badgeVariants.map((variant) => (
                <Badge key={variant} variant={variant}>
                  {variant}
                </Badge>
              ))}
            </Row>
          </Block>

          <Block title="Input, Textarea, Label" file="input.tsx · textarea.tsx · label.tsx">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Email" id="sg-email">
                <Input id="sg-email" type="email" placeholder="you@example.com" />
              </Field>
              <Field label="Disabled" id="sg-disabled">
                <Input id="sg-disabled" placeholder="Can't type here" disabled />
              </Field>
              <Field label="Invalid" id="sg-invalid">
                <Input id="sg-invalid" defaultValue="jag är" aria-invalid />
              </Field>
              <Field label="File" id="sg-file">
                <Input id="sg-file" type="file" />
              </Field>
              <Field label="Your answer" id="sg-textarea" className="sm:col-span-2">
                <Textarea id="sg-textarea" placeholder="Skriv din mening här…" />
              </Field>
            </div>
          </Block>

          <Block title="Select" file="select.tsx">
            <Select items={levels}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Choose a level" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(levels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Block>

          <Block title="Checkbox & Switch" file="checkbox.tsx · switch.tsx">
            <div className="flex flex-wrap gap-8">
              <div className="flex flex-col gap-3">
                <Label className="font-normal">
                  <Checkbox defaultChecked /> Checked
                </Label>
                <Label className="font-normal">
                  <Checkbox /> Unchecked
                </Label>
                <Label className="font-normal text-muted-foreground">
                  <Checkbox disabled /> Disabled
                </Label>
              </div>
              <div className="flex flex-col gap-3">
                <Label className="font-normal">
                  <Switch defaultChecked /> On
                </Label>
                <Label className="font-normal">
                  <Switch /> Off
                </Label>
                <Label className="font-normal text-muted-foreground">
                  <Switch disabled /> Disabled
                </Label>
              </div>
            </div>
          </Block>

          <Block title="Card" file="card.tsx">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Daily practice</CardTitle>
                  <CardDescription>10 sentences · about 5 minutes</CardDescription>
                  <CardAction>
                    <Badge variant="secondary">New</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  <Progress value={60} />
                  <p className="text-sm text-muted-foreground">6 of 10 done</p>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button>Continue</Button>
                  <Button variant="ghost">Skip</Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Correction</CardTitle>
                  <CardDescription>A Rätta-specific pattern built from semantic tokens</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-correction-border bg-correction-bg p-3 text-sm">
                    Jag <span className="text-text-correction line-through">är</span>{" "}
                    <span className="font-medium text-text-correction">har</span> två katter.
                  </div>
                </CardContent>
              </Card>
            </div>
          </Block>

          <Block title="Alert" file="alert.tsx">
            <div className="grid gap-4 md:grid-cols-2">
              <Alert>
                <InfoIcon />
                <AlertTitle>Default alert</AlertTitle>
                <AlertDescription>Your streak continues tomorrow.</AlertDescription>
              </Alert>
              <Alert variant="destructive">
                <TriangleAlertIcon />
                <AlertTitle>Destructive alert</AlertTitle>
                <AlertDescription>We couldn&apos;t save your answer.</AlertDescription>
              </Alert>
            </div>
          </Block>

          <Block title="Tabs" file="tabs.tsx">
            <div className="flex flex-col gap-8">
              <Tabs defaultValue="write">
                <TabsList>
                  <TabsTrigger value="write">Write</TabsTrigger>
                  <TabsTrigger value="review">Review</TabsTrigger>
                  <TabsTrigger value="history" disabled>
                    History
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="write" className="text-sm text-muted-foreground">
                  Default variant: “Write” panel.
                </TabsContent>
                <TabsContent value="review" className="text-sm text-muted-foreground">
                  Default variant: “Review” panel.
                </TabsContent>
              </Tabs>
              <Tabs defaultValue="write">
                <TabsList variant="line">
                  <TabsTrigger value="write">Write</TabsTrigger>
                  <TabsTrigger value="review">Review</TabsTrigger>
                </TabsList>
                <TabsContent value="write" className="text-sm text-muted-foreground">
                  Line variant: “Write” panel.
                </TabsContent>
                <TabsContent value="review" className="text-sm text-muted-foreground">
                  Line variant: “Review” panel.
                </TabsContent>
              </Tabs>
            </div>
          </Block>

          <Block title="Progress & Separator" file="progress.tsx · separator.tsx">
            <div className="flex max-w-md flex-col gap-4">
              <Progress value={25} />
              <Progress value={75} />
              <Separator />
              <div className="flex h-5 items-center gap-3 text-sm">
                <span>Vertical</span>
                <Separator orientation="vertical" />
                <span>separator</span>
              </div>
            </div>
          </Block>

          <Block title="Dialog & Tooltip" file="dialog.tsx · tooltip.tsx">
            <Row>
              <Dialog>
                <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>End this session?</DialogTitle>
                    <DialogDescription>
                      Your progress is saved. You can pick up where you left off.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>Keep going</DialogClose>
                    <DialogClose render={<Button />}>End session</DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" />}>Hover me</TooltipTrigger>
                <TooltipContent>Tooltip content</TooltipContent>
              </Tooltip>
            </Row>
          </Block>

          <Block title="Toast (Sonner)" file="sonner.tsx">
            <Row>
              <Button variant="outline" onClick={() => toast("Saved to your notebook")}>
                Default
              </Button>
              <Button variant="outline" onClick={() => toast.success("Correct! Bra jobbat.")}>
                Success
              </Button>
              <Button variant="outline" onClick={() => toast.info("New lesson available")}>
                Info
              </Button>
              <Button variant="outline" onClick={() => toast.warning("You're offline")}>
                Warning
              </Button>
              <Button variant="outline" onClick={() => toast.error("Something went wrong")}>
                Error
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
                    loading: "Checking your answer…",
                    success: "Checked",
                    error: "Failed",
                  })
                }
              >
                Loading → done
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  toast("Sentence deleted", {
                    description: "“Jag har två katter.”",
                    action: { label: "Undo", onClick: () => {} },
                  })
                }
              >
                With action
              </Button>
            </Row>
          </Block>
        </section>

        {/* -------------------------------------------------------------- Tokens */}
        <section id="semantic" className="flex scroll-mt-28 flex-col gap-8">
          <SectionTitle
            title="Semantic tokens"
            description="globals.css §2. Values change with the light/dark toggle. Utilities: text-text-primary, bg-surface-card, …"
          />
          {semanticGroups.map((group) => (
            <SwatchGroup key={group.title} group={group} values={values} />
          ))}
        </section>

        <section id="shadcn" className="flex scroll-mt-28 flex-col gap-8">
          <SectionTitle
            title="shadcn tokens"
            description="globals.css §3, mapped onto the semantic tokens. Utilities: bg-primary, text-muted-foreground, …"
          />
          {shadcnGroups.map((group) => (
            <SwatchGroup key={group.title} group={group} values={values} />
          ))}
        </section>

        <section id="primitives" className="flex scroll-mt-28 flex-col gap-6">
          <SectionTitle
            title="Primitives"
            description="globals.css §1. Same in both modes; use them only inside the token layer."
          />
          {ramps.map((ramp) => (
            <div key={ramp.name} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">{ramp.name}</h3>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                {ramp.shades.map((shade) => {
                  const variable = `--color-${ramp.name}-${shade.step}`
                  return (
                    <div key={shade.step} className="flex flex-col gap-1">
                      <div className={`h-12 rounded-md border ${shade.className}`} />
                      <span className="text-xs font-medium">{shade.step}</span>
                      <span className="font-sans text-[10px] text-muted-foreground">
                        {values[variable]}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </section>
      </main>

      <Toaster theme={theme} />
    </div>
  )
}

/* ------------------------------------------------------------------ helpers */

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1 border-b pb-3">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

function Block({ title, file, children }: { title: string; file: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <code className="font-sans text-xs text-muted-foreground">{file}</code>
      </div>
      <div className="rounded-xl border bg-card p-6">{children}</div>
    </div>
  )
}

function Row({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {label && <span className="w-24 font-sans text-xs text-muted-foreground">{label}</span>}
      {children}
    </div>
  )
}

function Field({
  label,
  id,
  className,
  children,
}: {
  label: string
  id: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

function SwatchGroup({ group, values }: { group: TokenGroup; values: Record<string, string> }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">{group.title}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {group.tokens.map((token) => (
          <div key={token} className="flex items-center gap-3 rounded-lg border bg-card p-2">
            <div
              className="size-10 shrink-0 rounded-md border"
              style={{ background: `var(${token})` }}
            />
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-sans text-xs">{token}</span>
              <span className="font-sans text-[10px] text-muted-foreground">{values[token]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
