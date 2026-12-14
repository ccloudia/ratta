---
name: Rätta
description: Find the right (Swedish) words.
colors:
  brand-burgundy: "#8b0923"
  burgundy-soft: "#fef4f4"
  burgundy-line: "#fbb1b0"
  action-lime: "#cfe20c"
  action-lime-hover: "#d9ec2f"
  highlight-lime: "#edf1b0"
  underline-lime: "#899603"
  replacement-olive: "#535b02"
  ink: "#292824"
  ink-secondary: "#716d65"
  ink-tertiary: "#83807a"
  page-paper: "#f5f5f2"
  card-white: "#ffffff"
  sheet-paper: "#f4f3ef"
  sunken-paper: "#f2f0ec"
  border-default: "#e4e1da"
  border-strong: "#d1cdc7"
  error-red: "#c2281d"
  error-red-bg: "#fdf0ee"
  success-green: "#2f6b2a"
  success-green-bg: "#eef6ec"
  warning-amber: "#8a5a00"
  warning-amber-bg: "#fbf4e3"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "42px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  display-mobile:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  logo:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  lead:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
  body-text:
    fontFamily: "Inter, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
  small:
    fontFamily: "Inter, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.08em"
rounded:
  mark: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  inset-card: "14px"
  sheet: "18px"
  chat: "20px"
  card: "28px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
  2xl: "32px"
  card-x: "60px"
  card-y: "56px"
components:
  button-primary:
    backgroundColor: "{colors.action-lime}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 22px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.action-lime-hover}"
    textColor: "{colors.ink}"
  button-ghost-pill:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 18px"
  button-send:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.chat}"
    size: "40px"
  card-main:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.card}"
    padding: "56px 60px"
  text-sheet:
    backgroundColor: "{colors.sheet-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body-text}"
    rounded: "{rounded.sheet}"
    padding: "20px 24px"
  tip-card:
    backgroundColor: "{colors.sheet-paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.inset-card}"
    padding: "14px 16px"
  explanation-card:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.inset-card}"
    padding: "14px 16px"
  chat-input:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body-text}"
    rounded: "{rounded.chat}"
    padding: "8px 8px 8px 20px"
  highlight-mark:
    backgroundColor: "{colors.highlight-lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.mark}"
    padding: "0 2px"
---

# Design System: Rätta

## Overview

**Creative North Star: "The Kind Proofreader"**

Rätta is a warm editor's desk. The page is warm off-white paper, the work sits on clean white cards with big soft corners, and corrections show up the way a kind proofreader would mark them: a lime highlighter on the changed word, a burgundy pen for the brand and its notes. Nothing shouts. One lime button says what to do next; everything else steps back so the user's own Swedish text is the thing on the page.

The feel is soft and calm. The interface is an Operate surface: one task (write → correct → review → copy), done mid-day with a real message about to be sent. Calm comes from a narrow palette, generous padding inside a single card per screen, soft diffuse shadows instead of borders, and motion that only fades and settles. Brand character lives in the details: the lowercase Bricolage "rätta" wordmark, the tight-tracked bold headlines, the printed-matter background art (an offset-print disc and the "Rättelser" paper scan) that sits faintly behind the card.

The Figma file "rätta" (key `YQx163Kn2jn41h2cXM8uCc`) is the source of truth. Its tokens are synced into `src/app/globals.css` and always win. Where Figma has a gap, the code fills it with generated in-between shades (OKLCH) or shadcn defaults, and says so in a comment.

**Key Characteristics:**
- One main white card per screen, 28px corners, floating on a warm paper page with a faint print-art background.
- Lime is the action and the highlighter; burgundy is the brand and the correction pen; everything else is warm neutral.
- Bricolage Grotesque for the wordmark and headlines, Inter for everything else.
- Depth from soft, wide, low-opacity shadows; almost no borders on the big surfaces.
- The user's Swedish text is set larger and airier (16px, 1.75 line height) than the interface around it.

## Colors

A warm-neutral paper palette with two accents that each do one job: lime for doing and highlighting, burgundy for the brand and for marking a correction.

Light mode is the only designed theme. The tokens already carry dark values (`.dark`), but there is no dark design in Figma and the app itself never switches to it; only the `/styleguide` page can preview dark. Treat dark as untested.

The colors live in three layers in `src/app/globals.css`: **primitives** (`--color-burgundy-700`, `--color-lime-300`, `--color-neutral-600`, full 50–950 ramps), **semantic tokens** (`--text-primary`, `--surface-card`, `--action-primary`, … with light and dark values), and the **shadcn variables** mapped onto the semantic layer (`--primary`, `--muted-foreground`, `--accent`, …). Components use the semantic or shadcn layer only. The `/styleguide` page (`src/app/styleguide/`) shows the tokens and components live; check new work against it.

### Primary
- **Proofreader Lime** (`action-lime`, Tailwind `bg-primary` / `bg-action-primary`): the single main action on a screen ("Correct text", "Log in"), the progress fill and the text caret. Hover goes one step lighter (`action-lime-hover`, `hover:bg-action-primary-hover`).
- **Highlighter Lime** (`highlight-lime`, `bg-accent` / `bg-surface-highlight`): the wash behind a changed word, ghost-button hover, and the selected state in menus. Text on it is always ink.
- **Underline Olive-Lime** (`underline-lime`, `decoration-lime-500`): the 2px underline under a corrected word in the text.
- **Replacement Olive** (`replacement-olive`, `text-lime-700`): the new word in an explanation's "old → new" line.

### Secondary
- **Rätta Burgundy** (`brand-burgundy`, `text-brand` / `bg-surface-brand`): the "rätta" wordmark, the "TIP" label, links (`text-text-link`), the strikethrough colour on an original word (`decoration-text-correction`), and the focus ring (`ring-ring`).
- **Correction Blush** (`burgundy-soft` with `burgundy-line`, `bg-correction-bg` / `border-correction-border`): reserved for correction surfaces.

### Neutral
- **Ink** (`ink`, `text-foreground` / `text-text-primary`): all primary text, and the chat send button's fill.
- **Secondary Ink** (`ink-secondary`, `text-muted-foreground`): supporting copy, back links, descriptions, the original word in "old → new".
- **Tertiary Ink** (`ink-tertiary`, `text-text-tertiary`): placeholders and disabled text only.
- **Page Paper** (`page-paper`, `bg-background`): the page behind everything; also the selected segment in toggles and the badge background in menus.
- **Card White** (`card-white`, `bg-card`): the main cards, pills, the chat box and popovers.
- **Sheet Paper** (`sheet-paper`, `bg-surface-sheet`): the results text sheet. Not in Figma; the user's pick (2026-12-03).
- **Avatar Blush** (`bg-surface-avatar`, `#e6cacf`, Figma "Avatar" fill): the round account button, with a burgundy user icon.
- **Sunken Paper** (`sunken-paper`, `bg-muted` / `bg-secondary`): secondary buttons and sunken areas.
- **Border** (`border-default`, `border-border`) and **Strong Border** (`border-strong`, `border-input`): dividers, explanation-card outlines and input strokes.

### Feedback
- **Error** (`error-red` on `error-red-bg`, `text-destructive`), **Success** (`success-green` on `success-green-bg`), **Warning** (`warning-amber` on `warning-amber-bg`). Red, green and amber are partly from Figma; the missing shades in each ramp are generated in between, and the code marks which is which.

### Named Rules
**The Ink-on-Lime Rule.** Text and icons on lime are always ink (`text-primary-foreground` / `--text-on-action`, neutral-900), never white, in both light and dark mode.

**The Semantic-Only Rule.** Components never use raw hex values or primitives (`bg-lime-300`, `#cfe20c`). Use the semantic or shadcn utilities: `bg-primary`, `bg-surface-card`, `text-muted-foreground`, `text-brand`. The existing exceptions (`text-lime-700` and `decoration-lime-500` on corrections, `text-white` on the chat send button, the shadow rgba values) are known; don't add new ones. If a colour is missing, add a semantic token in `globals.css` first.

## Typography

**Display Font:** Bricolage Grotesque (via `next/font`, `font-heading`, with the optical-size axis loaded so headings match Figma's width)
**Body Font:** Inter (via `next/font`, `font-sans`)

**Character:** Bricolage brings a slightly quirky, inky grotesque to the wordmark and headlines; Inter keeps everything else neutral and very readable. `h1`–`h4` default to Bricolage in the base layer; set `font-sans` on a heading that should read as UI (the "Feedback" column title does).

### Hierarchy
- **Logo** (800, 34px, line height 1, -0.04em): the lowercase "rätta" wordmark in the header, burgundy.
- **Display** (700, 42px desktop / 32px phone, -0.02em; line height 1.25, except the writing card's 42px headline, which uses 64px to match Figma): one headline per screen ("Find the right (Swedish) words", "3 changes to sound natural.", "Log in"). The headline states the result in plain words.
- **Lead** (400, 15px, 24px line height): the line under a display headline, in secondary ink.
- **Title** (600, 15px, Inter): column titles like "Feedback".
- **Body text** (400, 16px, line height 1.75): the user's Swedish text, in the editor and the text sheet. Always `lang="sv"`.
- **Body** (500, 14px): feedback rows, menu items, general UI.
- **Small** (400–600, 13px, line height 1.5): explanations, examples, tips, hints, action links, copy button.
- **Label** (600, 11px, 0.08em, uppercase): small section labels such as "TIP", in burgundy.
- Buttons: 14px medium by default, bold on the lime CTA.

### Named Rules
**The Text-Is-the-Hero Rule.** The user's Swedish text is set at 16px with a 1.75 line height, larger and airier than any UI copy around it. UI text stays at 15px or smaller.

**The Upright Rule.** No italics anywhere: not in headlines ("Your text, corrected."), tips, examples, notes or numbers, even where a Figma frame sets a word in italic. Italic emphasis reads as AI-generated polish. Emphasis comes from colour, weight or size, never from slant, and the italic Lora face is not loaded.

## Layout

- **One card per screen.** The page centres a single main card: the writing card is up to 780px wide, the results card up to 1040px, the login card is narrower (460px) with 48px padding on desktop (32 × 24px on phones) and the same corners, shadow and background art. Inside it, everything is a vertical stack.
- **Card padding:** 56px top/bottom × 60px sides on desktop (`sm:px-[60px] sm:py-14`), 32 × 24px on phones. The results card is a little tighter (36 × 44px). Vertical gaps inside: 28px in the writing card, 20px in the results card.
- **Results layout:** from `lg` (1024px) the text sheet and a 340px Feedback column sit side by side, 32px apart, split by a vertical separator and aligned at the top. Below `lg` they stack, sheet first.
- **Header:** the wordmark left, the account pill right, 48px side padding on desktop (24px on phones) and 32px from the top.
- **Chat box:** the full width of the results card, sticky 24px from the bottom of the results card.
- **Background art** is `fixed`, decorative (`aria-hidden`), and scales with the viewport as a unit: a print disc bottom-right on the writing screen, an offset-print strip on the right and a faded print-text scan on the left on results.
- **Touch:** on coarse pointers (`pointer-coarse:`), small text buttons and toggles grow to at least 36–44px tall without changing their look; keyboard hints (⌘ ↵) are hidden.
- Common spacing steps: 8, 12, 16, 20, 28, 32px.

## Elevation & Depth

Depth comes from soft, wide, low-opacity shadows on the big surfaces, never from heavy borders. The shadows are tinted toward a cool near-black (`rgba(20,20,26,…)`) and are barely there: a card should look like it floats a few millimetres above the paper. Inner surfaces (text sheet, tip card) are flat and separated by a tone shift (Sheet Paper on Card White) instead.

### Shadow Vocabulary
- **Card float** (`box-shadow: 0px 6px 24px 0px rgba(20,20,26,0.06)`): the writing and login cards.
- **Card float, large** (`box-shadow: 0px 30px 70px -16px rgba(20,20,26,0.08), 0px 6px 24px 0px rgba(0,0,0,0.06)`): the bigger results card.
- **Popover** (`box-shadow: 0px 2px 6px 0px rgba(0,0,0,0.06), 0px 20px 44px -8px rgba(20,20,26,0.16)`): menus such as the tone picker.
- **Chat lift** (`filter: drop-shadow(0px 6px 10px rgba(0,0,0,0.06))`): the sticky chat box.

### Named Rules
**The Tone-Not-Line Rule.** Inside a card, separate areas with a surface tone (Sheet Paper on Card White), not a border or a second shadow. Borders appear only on small outlined items (explanation card, inputs, toggles).

## Shapes

Soft, generous curves that step down as surfaces get smaller: main cards 28px, the text sheet 18px, inset cards (tip, explanation, menus) 14px, buttons 12px (`rounded-lg`, Figma radius/lg), small toggles 6–8px, and the highlight behind a word 4px. The chat box and its send button are rounder (20px), close to a pill. The Figma radius steps are sm 6, md 8, lg 12, xl 16 and full; bigger card radii are set per component.

## Components

### Buttons
Soft, calm, and only one of them loud.
- **Primary CTA** (`<Button size="cta">`): lime fill, ink text, bold 14px, 44px tall, 12px corners, 22px side padding. Hover goes one lime step lighter; pressing nudges it down 1px. Used once per screen. Can carry a `<Spinner>` and a quiet ⌘ ↵ hint at 55% opacity.
- **Ghost pill** (header "Log in" / "Log out"): white card fill, ink text, semibold, 10 × 18px padding, 12px corners. Hover only fades the white slightly (`hover:bg-card/80`); it does not turn lime like other ghost buttons.
- **Ghost** (`variant="ghost"`): no fill; hover in Highlighter Lime. Small ghost buttons (`size="sm"`) carry the per-suggestion actions "Keep mine" and "Undo" (13px).
- **Copy** (`CopyButton`): a ghost button with the copy icon and a 13px semibold "Copy" label that switches to a check and "Copied". Text links like "← Back" are ghost buttons with no padding, in secondary ink, turning ink on hover.
- **Send** (chat): a 40px ink circle-ish button (20px corners) with a white arrow-up icon. The only white-on-dark element.
- **Outline / Secondary**: shadcn defaults mapped to tokens; used sparingly ("Back to log in" after sign-up).
- **Focus:** every button shows a 3px focus ring in burgundy at 50% (`focus-visible:ring-3 ring-ring/50`). Disabled is 50% opacity with a not-allowed cursor.

### Cards / Containers
- **Main card** (writing, results, login): Card White, 28px corners, Card float shadow, no ring or border.
- **Text sheet** (`SuggestionView`): Sheet Paper, 18px corners, 20 × 24px padding, a small toolbar row on top (view toggle left, Copy right).
- **Tip card**: a soft lime tint (`bg-surface-highlight/60`, no border; user's call 2026-12-09, so it doesn't match the text sheet), 14px corners, 14 × 16px padding, a burgundy uppercase "TIP" label over 13px text.
- **Explanation card**: Card White with a 1px border, 14px corners, 14 × 16px padding. Title is "old → new" (old in secondary ink with a burgundy strikethrough, new in Replacement Olive), then the explanation, then the Swedish example, then the Keep / Undo actions.

### Inputs / Fields
- **Writing editor** (`TextEditor`): borderless, transparent, 16px / 1.75 text, a custom 3px lime caret that blinks while focused and dims to 40% when not.
- **Form fields** (login, shadcn `<Input>`): 44px tall, 12px corners, 14px side padding, 15px text, strong-border stroke, burgundy focus ring; only the field in error turns red. The password field has an eye toggle inside on the right.
- **Chat box**: white, 20px corners, a 1px lime border at 80% (`border-action-primary/80`), Chat lift shadow. On focus the border turns lime with a 3px lime ring at 40%.

### Highlights in the text
The signature of the product. A changed word is an inline ghost button that flows like text:
- **Corrected view:** the new word in ink, with a 2px Underline Olive-Lime underline (4px offset).
- **Original view:** the original word on a Highlighter Lime wash with the same lime underline (4px corners, 2px side padding cancelled by a -2px margin so words don't move).
- **Kept:** the user's word with a dotted secondary-ink underline, no wash.
- **While streaming:** each word fades into its lime wash over 700ms as its suggestion arrives.

### Toggles and menus
- **View toggle** (Corrected / Original): a 26px segmented control, 15%-ink border, white track, 12px semibold; the pressed segment takes Page Paper.
- **Tone picker**: a "Tone: Neutral" trigger (label in secondary ink, value in semibold ink) with a chevron that turns on open; the menu is a 14px-corner popover with the Popover shadow, each option a name plus a one-line description. Options that need an account show a small "Needs login" badge (11px semibold on Page Paper) and stay visible but unselectable.

### Logged-in header
- **Section tabs** (Correct / Learn / Personalize): a white pill (`rounded-xl`, 4px padding, soft card shadow) centred in the header; each tab is 14px, `rounded-[9px]`. The current one is filled ink with paper text (`aria-current="page"`); the others are secondary ink, ink on hover. Below `sm` the pill drops to its own row under the wordmark.
- **Account**: a 40px Avatar Blush circle on the right; its menu shows the email and "Log out".

### My library
- **Tabs** ("To practise" / "Done"): text links with a count badge, the current one underlined 2px in ink, on a 10%-ink hairline. No rounded corners on underlined tabs.
- **Practise box**: "N cards to practise", a progress bar and a round arrow button.
- **Cards**: `rounded-[18px]`, white, a 6%-ink hairline, in an auto-fill grid (min 260px). The sentence shows the new words in a lime highlight (`bg-accent`, ink text), as in the corrected text view; burgundy is kept for the original mistake (the underline in Practice); "You wrote: …" and the date sit below in 12px secondary ink.
- **Empty state**: no container, no button, no background art. The `PaperCorrection` illustration (white rounded sheets, a burgundy marker stroke, a lime highlighter patch and dark pen streaks that draw on), then "No cards yet" (24px bold) and one secondary-ink line. An empty **Done** tab uses the same block with `done`: a lime marker tick draws on last, "Nothing practised yet".

### Feedback list
An accordion of rows, 14px medium ink, each showing "old → new" in 13px semibold. Rows fade and slide up 4px into place (300ms) as they stream in. Opening a row shows its explanation card.

### Messages and notes
- **Errors** are plain red text (`<Alert variant="destructive">` with its box removed: no border, background or padding), placed right under the thing that failed. No toasts or boxed banners for form or request errors.
- **Standing notes** ("Log in to save this feedback"): 13px secondary ink with a 14px info icon, `role="note"`. A hint, never an alert. Hidden when logged in (it checks for the account menu's `data-logged-in`).
- **Waiting:** a small `<Spinner>` next to secondary-ink text ("Checking your text…"), or inside the CTA while it works.

### Icons
Every icon is a Lucide icon through `<Icon name="…" />` (`src/components/ratta/icon.tsx`), never a Figma SVG or another set. Sizes are 12–18px to match Figma, stroke 2, colour from the surrounding text. To add one, add an entry to the `ICONS` map with its Figma size.

### Motion
Motion is only ever a fade or a small settle: rows fade and slide 4px (300ms), highlights fade in (700ms), the chevron rotates, the CTA nudges 1px when pressed. The one exception is the empty-state illustration, whose strokes draw on (`animate-ink-draw`, 0.6s, staggered) like a pen, once. Every animation has a `motion-reduce:` fallback that turns it off.

## Do's and Don'ts

### Do:
- **Do** take colours from the semantic or shadcn utilities (`bg-primary`, `bg-surface-sheet`, `text-muted-foreground`, `text-brand`, `ring-ring`). Check `src/app/globals.css` before inventing anything.
- **Do** follow Figma first: when Figma has a token, use it exactly; for gaps, use a generated in-between shade or the shadcn default, and say so in a comment.
- **Do** keep one lime CTA per screen, built with `<Button size="cta">`.
- **Do** set the user's Swedish text at 16px / 1.75 with `lang="sv"`.
- **Do** separate areas inside a card with Sheet Paper, not borders.
- **Do** use `<Icon>` for every icon and add new Lucide icons to its map.
- **Do** give touch targets extra height with `pointer-coarse:` and keep a `motion-reduce:` fallback on every animation.
- **Do** reuse the existing components (`src/components/ui` for shadcn primitives, `src/components/ratta` for Rätta patterns) before making new ones.

### Don't:
- **Don't** put white text on lime. Text on `bg-primary` is always `text-primary-foreground` (ink).
- **Don't** write raw hex values or primitive colour classes (`#cfe20c`, `bg-lime-300`, `text-neutral-600`) in components. Add a semantic token if something is missing.
