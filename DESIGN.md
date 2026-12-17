---
name: Rätta
description: Sound like yourself in Swedish.
colors:
  action-lime: "#cfe20c"
  action-lime-hover: "#d9ec2f"
  action-lime-pressed: "#a7b605"
  highlight-lime: "#edf1b0"
  lime-faint: "#f9fbe0"
  brand-burgundy: "#8b0923"
  burgundy-wash: "#fee9e8"
  avatar-blush: "#e6cacf"
  ink: "#292824"
  ink-secondary: "#716d65"
  ink-tertiary: "#83807a"
  paper: "#fbf9f3"
  menu-white: "#ffffff"
  menu-selected: "#f5f5f2"
  gap-grey: "#f2f0ec"
  border-default: "#e4e1da"
  border-strong: "#d1cdc7"
  error-red: "#c2281d"
typography:
  wordmark:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  display-write:
    fontFamily: "Lora, serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: "72px"
    letterSpacing: "-0.03em"
  display-page:
    fontFamily: "Lora, serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: "76px"
  display-results:
    fontFamily: "Lora, serif"
    fontSize: "51px"
    fontWeight: 400
    lineHeight: "69px"
  display-notice:
    fontFamily: "Lora, serif"
    fontSize: "44px"
    fontWeight: 400
    lineHeight: "60px"
    letterSpacing: "-0.02em"
  display-phone:
    fontFamily: "Lora, serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: "48px"
    letterSpacing: "-0.03em"
  text-corrected:
    fontFamily: "Lora, serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "35px"
    letterSpacing: "-0.01em"
  section:
    fontFamily: "Lora, serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: "38px"
  text-library:
    fontFamily: "Lora, serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: "32px"
  text-editor:
    fontFamily: "Lora, serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "35px"
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Inter, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: "27px"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
  button:
    fontFamily: "Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
  small:
    fontFamily: "Inter, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  date:
    fontFamily: "Inter, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
rounded:
  sheet: "16px"
  button: "4px"
  mark: "4px"
  drop-area: "5px"
  menu-item: "6px"
  practice-gap: "12px"
  menu: "14px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "26px"
  2xl: "40px"
  page-x: "48px"
  page-x-phone: "24px"
  sheet: "32px"
components:
  button-primary:
    backgroundColor: "{colors.action-lime}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.action-lime-hover}"
    textColor: "{colors.ink}"
  button-primary-active:
    backgroundColor: "{colors.action-lime-pressed}"
    textColor: "{colors.ink}"
  button-primary-disabled:
    backgroundColor: "{colors.border-default}"
    textColor: "{colors.ink-tertiary}"
  button-secondary:
    textColor: "{colors.brand-burgundy}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.lime-faint}"
    textColor: "{colors.brand-burgundy}"
  writing-sheet:
    backgroundColor: "{colors.menu-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "32px"
  highlight-mark:
    backgroundColor: "{colors.highlight-lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.mark}"
    padding: "0 2px"
  practice-gap:
    backgroundColor: "{colors.gap-grey}"
    textColor: "{colors.ink}"
    rounded: "{rounded.practice-gap}"
    height: "66px"
  practice-gap-wrong:
    backgroundColor: "{colors.burgundy-wash}"
    textColor: "{colors.brand-burgundy}"
  account-avatar:
    backgroundColor: "{colors.avatar-blush}"
    textColor: "{colors.brand-burgundy}"
    rounded: "{rounded.full}"
    size: "40px"
---

# Design System: Rätta

## Overview

**Creative North Star: "The Kind Proofreader"**

Rätta looks like a proofreader's page. Everything sits straight on warm paper: a serif headline, the user's Swedish set like a printed text, and corrections in the margin. A lime marker shows what changed, and a burgundy pen shows what was written before. Thin rules and type do the separating, not boxes.

The feel is calm and editorial. This is a tool for one task (write, correct, review, copy), used in the middle of a day with a real message about to be sent. There is one lime button on each screen and everything else steps back. The character comes from cut-paper print art in burgundy, black and lime. It has a place on each screen where it helps and stays out of the way of the text.

The Figma file "rätta" (key `YQx163Kn2jn41h2cXM8uCc`) is the source of truth. Its tokens are synced into `src/app/globals.css` and always win. Where Figma has a gap, the code uses a generated in-between shade or the shadcn default, and says so in a comment.

**Key Characteristics:**
- One warm paper surface on every screen. No white cards, no tinted panels, no shadows on the page.
- Lora for headlines and all Swedish text, Inter for the interface, Bricolage Grotesque only for the logo: the wordmark, the avatar letter and the working ä.
- Lime means "do this" or "this is the right word". Burgundy means the brand or the correction pen.
- Thin rules separate areas. Corners are nearly square (2–4px) apart from menus and Practice.
- Cut-paper print art, always decorative, mostly on wide screens.

## Colors

Warm paper and ink, with two accents that each have a clear job.

Light mode is the only designed theme. The tokens have dark values, but there is no dark design and the app never switches to it. Treat dark as untested.

Colours live in three layers in `src/app/globals.css`: **primitives** (full 50–950 ramps), **semantic tokens** (`--surface-paper`, `--text-correction`, `--action-primary`, …) and the **shadcn variables** mapped onto them. Components use the last two.

### Primary
- **Proofreader Lime** (`action-lime`, `bg-primary`): the main action on a screen, the text caret, the patch behind the selected number in Learn, and a pinned correction. It is one step lighter on hover and one darker when pressed.
- **Highlighter Lime** (`highlight-lime`, `bg-surface-highlight` / `bg-accent`): the wash behind a corrected word, and a right answer in Practice.
- **Faint Lime** (`lime-faint`): hover on secondary buttons. The header's "Log in" uses Highlighter Lime instead, because the faint one barely shows there.

### Secondary
- **Rätta Burgundy** (`brand-burgundy`, `text-brand` / `text-text-correction`): the wordmark, the current section in the header, the new word in "old → new", the dotted line under an original mistake, text links, secondary buttons, the practice progress bar and the focus ring.
- **Burgundy Wash** (`burgundy-wash`): the gap after a wrong answer in Practice.
- **Avatar Blush** (`avatar-blush`, `bg-surface-avatar`): the round account button.

### Neutral
- **Paper** (`paper`, `bg-surface-paper`): the background of every screen.
- **Ink** (`ink`, `text-foreground`): headlines, the user's text, explanations.
- **Secondary Ink** (`ink-secondary`, `text-muted-foreground`): supporting lines, dates, quiet buttons, the old word in "old → new".
- **Tertiary Ink** (`ink-tertiary`): labels on disabled buttons only.
- **Strong Border** (`border-strong`, `border-border-strong`): the rules between areas.
- **Writing Grey** (`border-writing`, #a7a49e): the edge of the text box while the caret is in it. Light on purpose (2.5:1 on white). Not burgundy, which marks mistakes and errors, and not lime, which is too faint on white (1.4:1) and belongs to the right word and the main button.
- **Border** (`border-default`): disabled buttons and the progress track.
- **Gap Grey** (`gap-grey`): an open gap in Practice.
- **Menu White** (`menu-white`) and **Menu Selected** (`menu-selected`): menus, toasts and the text box, the only white surfaces (the box uses `bg-surface-card`).

### Feedback
- **Error** (`error-red`): a message or an over-the-limit count. Plain text, no box. Form rules in error use the burgundy `destructive` token.

### Named Rules
**The Ink-on-Lime Rule.** Text and icons on lime are ink or a very dark lime, never white.

**The Right-Word Rule.** Lime marks the right word. Burgundy marks the user's original mistake or the pen's note about it. Never mark a mistake in lime.

**The Semantic-Only Rule.** Use semantic or shadcn utilities in components, not raw hex or primitives. The known exceptions are the Practice cues (lime and burgundy ramp steps), the form-field rule (`neutral-500`) and the two shadows (menus, writing box). Don't add more: add a semantic token instead.

## Typography

**Display and text font:** Lora, upright only (`font-serif`)
**Interface font:** Inter (`font-sans`)
**Logo font:** Bricolage Grotesque (`font-logo`)

**Character:** Lora makes the page read like print and gives the Swedish text its own voice. Inter stays quiet around it. `h1`–`h4` default to Lora in the base layer, so interface text inside a heading, such as the correction rows, needs `font-sans`.

### Hierarchy
- **Wordmark** (800, 34px): lowercase "rätta", burgundy.
- **Display** (Lora 400): one headline per screen. 56px on Write, Learn and Personalize, 51px on results, 54px on login, 48px on "Password updated", 44px on the empty Learn page and the end of Practice. Phones: 34–40px.
- **Corrected text** (Lora 400, 24/35; phones 20/28): the user's text on the results screen, both to read and to edit in place.
- **Practice sentence** (Lora 400, 44/66; phones 30/52).
- **Section** (Lora 400, 26–28/38): "3 corrections", "Writing samples".
- **Library sentence** (Lora 400, 21/32; phones 19/30).
- **Editor text** (Lora 400, 18/28, -0.01em): the text on the Write screen. The instructions field on Personalize is 23/32.
- **Lead** (Inter 400, 17/27): the line under a headline.
- **Body** (Inter 400, 15/22): explanations, labels, header links. The new word in "old → new" is 600.
- **Button** (Inter 600, 14/20; 16px on the wide login buttons).
- **Small** (Inter 400–600, 13/18): quiet actions, notes, tips, category names.
- **Date** (Inter 400, 12/18): dates in Learn.

### Named Rules
**The Text-Is-the-Hero Rule.** Swedish text is always Lora, always `lang="sv"`, and larger than the interface text around it.

**The Upright Rule.** No italics anywhere, even where a Figma frame sets a word in italic. Italic emphasis reads as AI-generated polish. Use colour, weight or size. One exception: the burgundy tagline "One mistake at a time." under the Write headline (Lora italic 34/44, phones 26/34; user's call, 2026-12-16). The italic Lora face is loaded for that line only.

## Layout

- **Page:** 48px side padding and 32px above the header on desktop, 24px at the sides on phones. The header is the wordmark on the left, the sections in the middle and the account on the right. On phones the sections drop to their own row.
- **Write:** the headline and a white writing box, 760px wide, on the right of a 1280px frame. The collage (656px) fills the left and is cut off straight 50px before them. Below 1024px there is no collage.
- **Results:** up to 1075px. The headline, on the box’s left edge, then the white box (642px, at least 384px tall, with the bar inside it), then 48px and the corrections (385px). No divider between them, no rule under the headline. The dictionary print is at the top right and the ä print in the bottom left corner of the page. Below 1024px they stack, text first; on phones New text and Copy get their own line.
- **Learn:** up to 1104px. The headline and a line under it, as on Personalize. Numbered sentences, 48px, then the selected sentence's corrections in a white panel (408px), which stays in view on desktop. On phones the corrections sit below the list: choosing a sentence scrolls to them, and "Back to sentences" returns.
- **Personalize:** the same 1104px heading and rule, then two equal columns 56px apart: instructions, then writing samples. A full-width rule, then “Use as Like me” on the left and Save on the right. Below 1024px everything stacks.
- **Practice:** no sections in the header. The wordmark, the progress bar (390px) and "Exit practice", then one centred sentence. The last screen has no progress bar.
- **Log in:** from 1024px the collage fills a 584px column on the left and the form (up to 444px) is centred in the rest. Below that, the form alone.
- **Nothing jumps.** Controls keep their place between states: the results bar is the same in every state, and controls that don't apply are hidden with their space kept.
- **Touch:** on coarse pointers, small text buttons grow to about 40–46px tall without looking different. Keyboard hints are hidden, and controls that need a mouse or keyboard get a touch version ("Paste text").

## Elevation & Depth

The page is flat. Areas are separated by rules, space and type. Only the writing boxes and the corrections panel on Learn are white, with a thin edge and the faintest shadow.

### Shadow Vocabulary
- **Menu** (`box-shadow: 0px 2px 6px 0px rgba(0,0,0,0.06), 0px 20px 44px -8px rgba(20,20,26,0.16)`): the tone menu. Toasts use their default shadow.

### Named Rules
**The Rules-Not-Boxes Rule.** Separate areas with a 1px rule or space. No cards, tinted panels, pills or shadows on the page.

## Shapes

Nearly square, like cut paper: buttons and word marks 4px, the drop area 5px. Softer corners belong to things above the page (menus 14px) to the writing box (16px) and to the gap in Practice (12px). Circles are for the account avatar and "Try again". The selected number in Learn sits on a lime patch tilted by 3 degrees.

## Components

### Buttons
One loud button, and the rest quiet.
- **Primary** (`<Button size="cta">`): lime, ink label, 44px tall, 4px corners. Practice uses 52 × 200px and login 52px at full width. Disabled is solid grey, not faded lime. While working it stays lime and the same size, and the label becomes the wordmark's ä in ink, its two dots hopping in turn.
- **Secondary** (`variant="outline"`): transparent with a burgundy outline and label. Used for "Log in" in the header.
- **Quiet** (New text, Copy): 13px secondary ink, no box, ink on hover.
- **Text link** (Show all, login links): burgundy, 600. Underlined on hover, or always under a form.
- **Focus:** a 3px burgundy ring at 50%. Pressing moves a button down 1px.

### Writing box
White, with a faint 1px edge, 16px corners, 32px padding (20px on phones) and a barely-there shadow (`0px 4px 16px #2e24140a`). The same box holds the text on Write and on results. Lora 24/35 (20/28 on phones). "Start writing in Swedish…" while empty, with a 2px lime caret that blinks while focused; Write starts with the caret in the box. While you write, the edge turns Writing Grey, with no glow. The tone is on the left, with grey behind it on hover and while open. "Correct text" is on the right, 46px tall with 8px corners and, on Write, a quiet ↵ hint. Enter corrects and Shift + Enter makes a new line; on touch screens Return makes a new line.

### Corrected text
The signature of the product. A changed word is a button that flows like text.
- **Corrected view:** the new word on Highlighter Lime.
- **Original view:** the user's word with a dotted burgundy underline.
- **Hover or focus:** a marker stroke is drawn left to right, on the word and its correction together. A pinned word takes the stronger lime.
- **Elsewhere in the text:** clicking starts editing in place, at that spot, in both views; in the empty space below, at the end. There is no Edit button. The Tab key lands on the white box (burgundy ring) and Enter starts editing. The marks stay while editing and move with the text; changing a marked word removes its mark.
- **View switch:** two 16px tabs on the headline’s line, with a burgundy underline that slides. Their labels can’t be selected as text. They stay while editing, and each tab keeps its own changes until “Correct text” checks the open one.

### Corrections column
Rows between rules: the old word struck through in grey, an arrow and the new word in burgundy, then the reason. Choosing a row marks it and its word in the stronger lime. Below is the tip, as small text with no box.

### Form fields
A 15px label, the text and one rule. No box. The rule turns ink and doubles on focus, and burgundy on error. Passwords have a 24px eye button. Browser autofill is painted over with Paper.

### Header
Plain 15px links, 45px apart. The current section is burgundy and 600 with a 2px rule under it. The account button is a 40px blush circle with the email's first letter in burgundy Bricolage. The header stays in place between Correct, Learn and Personalize. The burgundy line slides to the section you pick, right on the click.

### Learn
Numbered sentences with dates (the year only when it isn't this year). Rows are 64px, or two lines at most with an ellipsis. The selected one is shown in full at weight 500 with its mistakes underlined, and its corrections are in a white panel styled like the writing box: category, "old → new", reason. The bin is faint (50%) until hover or focus, and full strength on touch. Removing leaves "Correction removed. Undo" for five seconds.

### Practice
One sentence with a gap. Right: the gap turns lime, a hand-drawn olive tick is drawn at its top-right corner and the next sentence comes in. Wrong: the gap turns burgundy wash with a hand-drawn burgundy cross (two pen strokes), the prompt stays and a hint appears. "Check answer" with nothing typed asks for an answer.

### Personalize
The instructions are in the white writing box and the samples in a dashed drop area beside it, both 200px tall with 16px corners, with the character count and the privacy line under them. The three newest samples show between rules; “Show all” opens the rest. Adding a pasted text or removing one shows a toast with Undo.

### Tone menu
"Tone: My tone" as plain text with an icon and chevron. The menu is white with 14px corners, and each tone has a one-line description. "Like me" sits below a rule and says "Needs login" when logged out. Choosing it then opens log in.

### Messages
- **Errors** are plain text right under the thing that failed.
- **Toasts** (bottom centre) confirm something that happened elsewhere or offer a way back ("Undo", "Back to result").
- **Empty states** are a print, a serif headline, one line and at most one button.

### Print art
Cut-paper prints in `public/art/`: the Write collage, the dictionary vignette and corner ä on results, the login collage, the book beside the Learn title and the quotation marks beside Personalize (about 70px, not on phones), the open book on an empty Learn page and the tick at the end of Practice. Always `aria-hidden`. The page art is hidden below 1024px, except the small ones on Learn and at the end of Practice.

### Icons
Every icon is from Lucide through `<Icon name="…" />` (`src/components/ratta/icon.tsx`), never a Figma SVG. To add one, add it to the `ICONS` map with its Figma size. The one exception is the tick and cross in Practice, drawn by hand as pen marks (`PenMark` in `practice.tsx`): 26px, no circle behind them.

### Motion
"From print to prose": things print, fade or settle. No bounce. Fast 150ms, default 220ms, expanding 280ms, page 600ms; ease `cubic-bezier(0.22, 1, 0.36, 1)`. On a first visit the collage prints in behind a sweeping mask. Then the same marker stroke runs once over "One mistake at a time.", which keeps the soft lime. Going from Write to results, the collage becomes the corner print and the headline, box and text move into place. Hovering the wordmark draws a pen line under it (300ms, back in 200ms) and the dots of the ä hop 2.5px, 60ms apart. The pen marks in Practice draw in 280ms. While checking, a soft lime marker stroke draws under each word as its correction arrives (280ms); then the corrected words take their place and a bright stroke runs over them in reading order, 50ms apart, and dries to the resting lime (700ms). The ä on the button is the only loader there. With reduced motion, every change is instant and the button says "Correcting…" or "Checking…" instead of the ä. On Learn and Personalize the heading shows at once and the rest fades in 4px from below. Grey loading lines appear only after 200ms.

## Do's and Don'ts

### Do:
- **Do** follow Figma first. For gaps, use a generated in-between shade or the shadcn default and say so in a comment.
- **Do** build every screen on `bg-surface-paper` and separate areas with `border-border-strong` rules.
- **Do** keep one lime button per screen, built with `<Button size="cta">`.
- **Do** set Swedish text in Lora with `lang="sv"`.
- **Do** give headings `font-serif`.
- **Do** offer Undo when something is removed or added by accident.
- **Do** give touch targets extra height with `pointer-coarse:`.
- **Do** reuse `src/components/ui` and `src/components/ratta` before making something new.

### Don't:
- **Don't** put content in cards, tinted panels or pills, and don't add shadows to the page.
- **Don't** use italics.
- **Don't** put white text on lime.
- **Don't** use raw hex values or primitive colour classes in new components.
- **Don't** let controls move when the state changes.
