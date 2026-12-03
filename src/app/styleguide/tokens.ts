// Token lists for the /styleguide page. Keep in sync with src/app/globals.css.

export type TokenGroup = { title: string; tokens: string[] }

/** Rätta semantic tokens (globals.css §2), switch with light/dark. */
export const semanticGroups: TokenGroup[] = [
  {
    title: "Text",
    tokens: [
      "--text-primary",
      "--text-secondary",
      "--text-tertiary",
      "--text-on-brand",
      "--text-on-action",
      "--text-on-highlight",
      "--text-on-highlight-secondary",
      "--text-link",
      "--text-correction",
    ],
  },
  {
    title: "Surface",
    tokens: [
      "--surface-page",
      "--surface-card",
      "--surface-input",
      "--surface-sunken",
      "--surface-highlight",
      "--surface-brand",
      "--surface-inverse",
    ],
  },
  {
    title: "Border",
    tokens: ["--border-default", "--border-strong", "--border-focus"],
  },
  {
    title: "Action",
    tokens: [
      "--action-primary",
      "--action-primary-hover",
      "--action-secondary",
      "--action-secondary-hover",
    ],
  },
  {
    title: "Brand, correction & progress",
    tokens: [
      "--brand",
      "--correction-bg",
      "--correction-border",
      "--progress-fill",
      "--progress-track",
    ],
  },
  {
    title: "Feedback",
    tokens: [
      "--feedback-error",
      "--feedback-error-bg",
      "--feedback-success",
      "--feedback-success-bg",
      "--feedback-warning",
      "--feedback-warning-bg",
    ],
  },
]

/** shadcn variables (globals.css §3), mapped onto the semantic layer. */
export const shadcnGroups: TokenGroup[] = [
  {
    title: "Base",
    tokens: [
      "--background",
      "--foreground",
      "--card",
      "--card-foreground",
      "--popover",
      "--popover-foreground",
      "--primary",
      "--primary-foreground",
      "--secondary",
      "--secondary-foreground",
      "--muted",
      "--muted-foreground",
      "--accent",
      "--accent-foreground",
      "--destructive",
      "--border",
      "--input",
      "--ring",
    ],
  },
  {
    title: "Chart",
    tokens: ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"],
  },
  {
    title: "Sidebar",
    tokens: [
      "--sidebar",
      "--sidebar-foreground",
      "--sidebar-primary",
      "--sidebar-primary-foreground",
      "--sidebar-accent",
      "--sidebar-accent-foreground",
      "--sidebar-border",
      "--sidebar-ring",
    ],
  },
]

/*
 * Primitive ramps (globals.css §1). Tailwind v4 only emits a theme variable
 * when something uses it, so each swatch is listed as a full, literal class
 * name: that makes Tailwind generate every --color-* variable shown here.
 */
export type Ramp = { name: string; shades: { step: string; className: string }[] }

export const ramps: Ramp[] = [
  {
    name: "burgundy",
    shades: [
      { step: "50", className: "bg-burgundy-50" },
      { step: "100", className: "bg-burgundy-100" },
      { step: "200", className: "bg-burgundy-200" },
      { step: "300", className: "bg-burgundy-300" },
      { step: "400", className: "bg-burgundy-400" },
      { step: "500", className: "bg-burgundy-500" },
      { step: "600", className: "bg-burgundy-600" },
      { step: "700", className: "bg-burgundy-700" },
      { step: "800", className: "bg-burgundy-800" },
      { step: "900", className: "bg-burgundy-900" },
      { step: "950", className: "bg-burgundy-950" },
    ],
  },
  {
    name: "lime",
    shades: [
      { step: "50", className: "bg-lime-50" },
      { step: "100", className: "bg-lime-100" },
      { step: "200", className: "bg-lime-200" },
      { step: "300", className: "bg-lime-300" },
      { step: "400", className: "bg-lime-400" },
      { step: "500", className: "bg-lime-500" },
      { step: "600", className: "bg-lime-600" },
      { step: "700", className: "bg-lime-700" },
      { step: "800", className: "bg-lime-800" },
      { step: "900", className: "bg-lime-900" },
      { step: "950", className: "bg-lime-950" },
    ],
  },
  {
    name: "neutral",
    shades: [
      { step: "0", className: "bg-neutral-0" },
      { step: "50", className: "bg-neutral-50" },
      { step: "100", className: "bg-neutral-100" },
      { step: "200", className: "bg-neutral-200" },
      { step: "300", className: "bg-neutral-300" },
      { step: "400", className: "bg-neutral-400" },
      { step: "500", className: "bg-neutral-500" },
      { step: "600", className: "bg-neutral-600" },
      { step: "700", className: "bg-neutral-700" },
      { step: "800", className: "bg-neutral-800" },
      { step: "900", className: "bg-neutral-900" },
      { step: "950", className: "bg-neutral-950" },
    ],
  },
  {
    name: "red",
    shades: [
      { step: "50", className: "bg-red-50" },
      { step: "100", className: "bg-red-100" },
      { step: "200", className: "bg-red-200" },
      { step: "300", className: "bg-red-300" },
      { step: "400", className: "bg-red-400" },
      { step: "500", className: "bg-red-500" },
      { step: "600", className: "bg-red-600" },
      { step: "700", className: "bg-red-700" },
      { step: "800", className: "bg-red-800" },
      { step: "900", className: "bg-red-900" },
      { step: "950", className: "bg-red-950" },
    ],
  },
  {
    name: "green",
    shades: [
      { step: "50", className: "bg-green-50" },
      { step: "100", className: "bg-green-100" },
      { step: "200", className: "bg-green-200" },
      { step: "300", className: "bg-green-300" },
      { step: "400", className: "bg-green-400" },
      { step: "500", className: "bg-green-500" },
      { step: "600", className: "bg-green-600" },
      { step: "700", className: "bg-green-700" },
      { step: "800", className: "bg-green-800" },
      { step: "900", className: "bg-green-900" },
      { step: "950", className: "bg-green-950" },
    ],
  },
  {
    name: "amber",
    shades: [
      { step: "50", className: "bg-amber-50" },
      { step: "100", className: "bg-amber-100" },
      { step: "200", className: "bg-amber-200" },
      { step: "300", className: "bg-amber-300" },
      { step: "400", className: "bg-amber-400" },
      { step: "500", className: "bg-amber-500" },
      { step: "600", className: "bg-amber-600" },
      { step: "700", className: "bg-amber-700" },
      { step: "800", className: "bg-amber-800" },
      { step: "900", className: "bg-amber-900" },
      { step: "950", className: "bg-amber-950" },
    ],
  },
]
