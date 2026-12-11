# Rätta: handoff

_Last updated 2026-12-09._

Rätta helps people sound like themselves in Swedish. You write a text and get suggestions for more natural phrasing, an explanation for each one. Every suggestion is applied unless you choose to keep your own words.

**Status (end of 2026-12-01):** the core flow works end to end (write → correct → review → copy) on the real model. `/api/correct` calls OpenAI (`gpt-6.2-astra`) when `OPENAI_API_KEY` is set and the pattern-based mock otherwise, and streams suggestions in as they're ready. The results card has a chat box backed by the same model (2026-12-03): it takes a new text (optionally with a tone) or a tone change; anything else gets a "for now I can…" reply. Email + password login (Supabase) since 2026-12-09, with saved changes in My library. No rate limiting, no tests. The project is in git, pushed to the private GitHub repo https://github.com/ccloudia/ratta (since 2026-12-09); the chat box was committed on 2026-12-06. `tsc` and `eslint` pass.

## Start here tomorrow

1. **Logged in, the app is now three sections** (2026-12-09, committed): the header has **Correct / Learn / Personalize** pill tabs and an avatar menu (email + Log out). Correct is the home page. **Learn is "My library"**: every change from a logged-in correction is saved (tone-only `style` changes excluded) and shown as a card. **Personalize** is a "Coming soon" page.
2. **Supabase is set up** (2026-12-09, via the CLI): project `ratta` (ref `pchkctkdayzvjpfqclvn`, eu-north-1, org "Product Lab AI"). URL, publishable key and DB password are in `.env.local`. Auth settings live in `supabase/config.toml` and are applied with `supabase config push --remote=pchkctkdayzvjpfqclvn --yes` (run `supabase config diff` first). Tables live in `supabase/migrations/`, applied with `supabase db push --remote=pchkctkdayzvjpfqclvn -p "$SUPABASE_DB_PASSWORD" --yes` (add `--dry-run` first). The user tested sign-up, email confirmation, log in and log out on 2026-12-09.
3. **Not yet seen with real cards:** the library's filled state (tabs, practise box, cards) was built but only the empty state was checked in the browser. Correct a text while logged in, then open Learn.
4. **OpenAI key:** the user decided (2026-12-03) to keep the current key, even though it was pasted into a chat on 2026-12-01. Don't bring up rotating it again.
5. Then continue the plan (see **Login** below).
6. **UI fixes round** (started 2026-12-11): an Impeccable critique + audit of every screen (design 26/40, technical 14/20). The user wants every finding fixed before testers, in batches: 1 "Like me" unlocked when logged in (done: `page.tsx` resolves `{ loggedIn, tone }` and `RattaApp` passes `isLoggedIn` to `TonePicker` and `ResultsChat`), 2 Learn trust (fully corrected sentences, duplicates and broken cards, remove/practise again, lime for the right word and burgundy only for the original mistake: user's call), 3 My voice, 4 accessibility, 5 Practice, 6 login and navigation, 7 token clean-up.

## Login (started 2026-12-08)

User's choices: **Supabase**, **email + password** (Supabase stores only a hash). The app keeps working logged out; login unlocks "Like me" and saved feedback. No Figma design exists for login: `/login` reuses the writing card's look (rounded-[28px] card, same background art, lime CTA).

- Without the Supabase keys, the app behaves as before and the form says "Login isn't set up yet".
- `getCurrentUser()` (`src/lib/auth.ts`) is the only session read; it uses `getClaims()`. Cache Components is on, so anything calling it must sit inside `<Suspense>` (the header's account slot does, with an invisible placeholder the size of the button).
- `/auth/confirm` handles both `?code=` (Supabase's default email) and `?token_hash=&type=`.
- Checked 2026-12-08 at desktop size without keys: layout, mode switch, short-password error (only the password field turns red), keys-missing message, home header. `tsc`, `eslint`, `next build` pass.

Planned batches, each shown before committing:
1. ~~Login page, header Log in / Log out~~ (committed 2026-12-09)
2. ~~Logged-in header (tabs + avatar menu), saving changes, My library and its empty state~~ (committed 2026-12-09)
3. **Practice** (the practise box's arrow is a disabled placeholder): practise a card, then set `mastered_at` so it moves to Done
4. **Forgot password** (needed now that there are passwords), then wire the logged-in state into the app: "Like me" unlocked, the "Log in to save this feedback" note as a link to `/login` (it is already hidden when logged in, 2026-12-09)
5. Usage limits on `/api/correct` and `/api/chat` (stricter when logged out)
6. **My voice** (Personalize) and "Like me" profiles (needs tables + row-level security, and design decisions)

## Run it

```bash
npm run dev   # http://localhost:3000
```

The OpenAI key lives in `.env.local` (gitignored by `.env*`, read only on the server; never prefix it with `NEXT_PUBLIC_`):

```bash
OPENAI_API_KEY=sk-proj-...
```

Without it, the routes use the mock. **`RATTA_MOCK=1` in `.env.local` forces the mock for both `/api/correct` and `/api/chat` while keeping the key**, so you can test without spending tokens (added 2026-12-03, and on by default since then; remove the line or set it to `0` for the real model, no restart needed). The response headers `x-ratta-corrector` and `x-ratta-chat` (`openai` or `mock`) say which one ran. The mock only knows 4 rules (see the sample text below), never says "not Swedish", and ignores the tone.

Paste this to see all four mock corrections:

> Hej! Jag har bott i Sverige sedan tre år och jobbar som designer. Igår jag gick till ett möte med min chef och vi pratade om min nya projekt. Jag tycker att det var mycket rolig, och jag ser fram emot att börja!

**Next.js 16 with breaking changes.** Read `AGENTS.md` and the guides in `node_modules/next/dist/docs/` before writing code. For example, `next/image` uses `preload` now; `priority` is deprecated.

## Design source

- **Figma file:** "rätta", key `YQx163Kn2jn41h2cXM8uCc`, page "to implement"
  - Writing screen: node `215:376`
  - Results screen with the tone menu open: node `237:532`
  - Tokens: page "Tokens" (`224:154`), already synced into `src/app/globals.css`
- **Token rule:** Figma values win. Missing values fall back to generated in-between shades or shadcn defaults. Use semantic tokens (`text-muted-foreground`, `bg-action-primary`, …) in components, not raw hex.

**Where the code differs from Figma** (the user asked for each of these):
- Headline is "Find the right (Swedish) words" (user's wording, 2026-12-03; was "Sound like yourself in Swedish.") and the subtitle line is removed.
- On the results screen, the text box and the Feedback column are top-aligned. Figma vertically centres them.
- The text cursor is a custom 3×17px lime bar. Figma's marker is 4×13px.
- The placeholder uses the lighter `text-tertiary` token.

## Code map

| Path | What |
|---|---|
| `src/app/page.tsx` | Renders `RattaApp` |
| `src/components/ratta/ratta-app.tsx` | Page shell; switches between the writing and results screens |
| `src/hooks/use-correction.ts` | All flow state: text, tone, `result` (last complete correction), `draft` (the one streaming in), active suggestion, keep mine/undo, loading, error. Reads the `/api/correct` stream |
| `src/app/api/correct/route.ts` | `POST { text, tone }` → a stream of `CorrectionEvent`s (newline-delimited JSON), or a plain `{ error }` with a 4xx for invalid input (max 5,000 chars). Picks OpenAI or the mock |
| `src/lib/correction/openai-correct.ts` | Server-only. Prompt, JSON output schema, the streaming OpenAI call, and turning the reply into `Suggestion`s as they arrive |
| `src/lib/correction/json-stream.ts` | Pulls each finished suggestion object out of the model's JSON while it's still being written |
| `src/lib/correction/locate.ts` | Finds each quoted phrase in the text (via its `context` first) and assigns `start`/`end`; drops no-ops, misses and overlaps. `createLocator` does it one suggestion at a time, for streaming |
| `src/lib/correction/types.ts` | `Suggestion`, `CorrectionResult` (incl. `notSwedish`), `Tone`/`TONES`, `SUGGESTION_CATEGORIES` (category → row label), `CorrectionEvent` (the stream's line format) |
| `src/lib/correction/apply.ts` | Splits text into plain runs and suggestions; builds the copy-ready text |
| `src/lib/correction/mock-correct.ts` | Fallback pattern-based corrector (4 rules), used when there's no API key. Never flags "not Swedish" |
| `writing-card.tsx`, `text-editor.tsx`, `tone-picker.tsx` | Writing screen |
| `results-card.tsx`, `suggestion-view.tsx` (+ `ChangeMark`), `view-toggle.tsx` | Results screen, left side |
| `feedback-list.tsx`, `explanation-card.tsx`, `suggestion-actions.tsx`, `tip-card.tsx` | Results screen, right side |
| `results-chat.tsx` | Chat box at the bottom of the results card ("Chat composer" in Figma). Sends each message to `/api/chat`, shows "Thinking…", then calls `onNewText(text, tone?)` or `onToneChange`. Blocks "Like me" when logged out |
| `src/app/api/chat/route.ts` | `POST { message, tone }` → `ChatReply` (`{ reply, action }`, see `lib/chat/types.ts`) or `{ error }`. OpenAI with a key, `lib/chat/mock-chat.ts` rules otherwise; header `x-ratta-chat` |
| `src/lib/chat/openai-chat.ts` | Server-only. Chat prompt and schema: `action` new_text / set_tone / none, `text_source` whole_message / extracted (the model copies the text only when the message wraps it in a request) |
| `src/lib/openai/client.ts` | Shared client set-up and model (`gpt-6.2-astra`, `OPENAI_MODEL` override) for the corrector and the chat |
| `copy-button.tsx`, `profile-nudge.tsx`, `site-header.tsx`, `background-art.tsx`, `icon.tsx` | Shared pieces |
| `src/lib/library.ts` | Saved changes: `libraryWriter()` (used by `/api/correct` after `done`; null when logged out), `getLibrary()`, `sentenceAround()` |
| `supabase/migrations/*_saved_changes.sql` | `saved_changes` table, unique per user + sentence + position + replacement, RLS: own rows only |
| `src/app/learn/page.tsx`, `library.tsx` | My library: "To practise" / "Done" tabs (`?tab=done`), practise box, cards. Empty: `paper-correction.tsx` illustration and no background art |
| `paper-correction.tsx` | Empty-state SVG: white sheets with marker, highlighter and pen strokes that draw on (`animate-ink-draw`) |
| `account-menu.tsx`, `coming-soon.tsx`, `src/app/personalize/page.tsx` | Avatar menu; placeholder page for Personalize |
| `public/art/*.png` | Art exported from Figma (`public/icons/*.svg` is unused since the switch to Lucide) |

## Product decisions already made

- The text sheet has two views: **Corrected** (default, the copy-ready text) and **Original**, labelled **"As written"** since 2026-12-06 (F15: "Original" is also a tone; the code value is still `"original"`). There's no strikethrough "changes" view any more (removed at the user's request, 2026-12-01). **Both views mark every changed word the same way and make it clickable** (2026-12-06, from the Impeccable critique, F1; this replaces the earlier "Corrected is plain text" decision): **Corrected** shows the new word with only a lime underline, no fill even on hover; **Original** shows the user's word with the same underline plus the lime fill (`bg-accent`). The underline is `decoration-lime-500` in both views since 2026-12-06 (F19, user's call): the brand lime-300 was about 1.3:1 on the grey sheet; lime-500 passes 3:1. Clicking a word opens its explanation and keeps the current view. **No outline or other marker on the open word** in either view (user's call, 2026-12-06): the open Feedback row is the only marker. A kept suggestion shows the user's word with a dotted underline in both views. Copy still gives clean text. One component, `ChangeMark` in `suggestion-view.tsx`, draws both views.
- **Feedback rows always read "old → new"** (2026-12-06, F6), built in the UI from `original` and `replacement`; the model's `summary` is only a fallback when the pair is longer than 32 characters. A kept row reads "rolig · kept", and a kept explanation card reads "rolig (kept) · suggestion: roligt", never struck through (F20).
- **Learner-friendly category labels** (2026-12-06, F22): `gender` is "En/ett word" and `agreement` is "Word ending" (it also covers plural and verb endings, so not "Adjective ending"). Labels live in `SUGGESTION_CATEGORIES`; the mock reads them from there.
- **No Accept button.** Every suggestion is applied unless the user presses **Keep mine**, which puts their words back in the copied text. A kept suggestion shows "Kept your version ·" followed by a **"Use suggestion"** text button that applies the suggestion again (2026-12-06, F8; was an undo arrow). `SuggestionStatus` is `"applied" | "kept"`.
- An explanation opens **inline under its feedback row**, as an accordion. In the Original view, clicking a highlighted word opens the same row.
- **Results stream in.** Pressing "Correct text" switches to the results screen at once: the heading says "Checking your text…", the sheet shows the text as written, and feedback rows fade in one by one with "Checking grammar and phrasing…" / "Checking for more…" underneath. Rows can't be opened, and the view switch, tone picker, copy icon, tip, profile nudge and chat box stay hidden until every suggestion is in. Then the corrected text replaces the original. If the first correction fails, the app goes back to the writing screen with the error.
- **Changing the tone on results re-runs the correction.** Since 2026-12-06 (F9), a kept word stays kept when the new tone suggests a change to exactly the same span (`carryKept` in `use-correction.ts`, tone changes only; a fresh correction starts clean); other Keep mine choices reset. If that request fails, the error shows under the heading, the old suggestions stay, and the tone picker goes back to the tone they were made with.
- **Copy** sits in the text sheet's toolbar only; the big "Copy text" button was removed (2026-12-01). Since 2026-12-06 (F2) it's a labelled ghost button, "Copy" with the icon, that shows "✓ Copied" for 2 s instead of a toast; a failure still shows a toast.
- **Chat box comes last.** It's hidden (not unmounted) while a correction streams in, so it appears after the rows and tip, and a tone change asked for in the chat keeps the conversation. Focused, it has a lime border and ring (`action-primary`), not the global burgundy focus ring.
- **Ghost buttons hover lime** (design system, `ui/button.tsx`): `hover:bg-accent` / `aria-expanded:bg-accent`, the lime highlight surface. Applies to Copy, Keep mine, Use suggestion and the dialog close button; buttons with their own background or `hover:bg-transparent` keep theirs.
- **Same background art on both screens** (user's call, 2026-12-01): the print disc and paper texture. The Figma "Resultat – Chat" art is still in `background-art.tsx` as `variant="results"`, unused.
- **Not Swedish** (another language or gibberish): the results screen says "This doesn’t look like Swedish.", names the language in the Feedback column when there is one, and hides the tone picker, copy icon and profile nudge. The user goes back with "← New text".
- **"Like me"** uses the My voice style guide when there is a profile; logged in without one it corrects as plain "Original".
- **Results layout** (user's sketches, 2026-12-03; changed 2026-12-06, F7): the results card is top-anchored (`justify-start`) and **hugs its content**, with the chat bar as its last child (full width with a 1px lime border at 80% since 2026-12-09; was 620px, centred), right under the content. It used to grow to the bottom of the screen (`flex-1`, bar pushed down with `mt-auto`), which left 200–400px of empty white on desktop; the user approved the change. Centring the card was tried and rejected: it jumped when results arrived. The bar is `sticky bottom-6`, so on a long page it floats at the bottom of the screen over the card and comes to rest inside it at the end. (A `position: fixed` bar outside the card was tried and rejected.) The tone chip lives in the bar (menu opens upward), not in the text sheet; since 2026-12-06 (F3) it reads "Tone: Original" (the current tone), not "Change tone". The text sheet has equal 20px top and bottom padding and hugs its text. The profile nudge sits top right, on the "← New text" line, right-aligned with the Feedback column. Since 2026-12-06 (F16) it's quiet grey text, "Log in to save this feedback" with an info icon, not a lime box, and below `lg` it moves to the end of the Feedback column.
- **"← Back"** (2026-12-09, user's call; replaces "← New text" and the F21 "Edit this text" link): the only link above the headline. It opens the editor with the corrected text, Keep mine choices included; while a correction is still streaming it goes back to the text as written.
- **Tip card is a soft lime tint** (2026-12-09, user's pick; `bg-surface-highlight/60`), so it no longer matches the grey text sheet (F31 had made it Sheet Paper).
- **Library empty states** (2026-12-09): no cards at all → the `PaperCorrection` illustration + "No cards yet"; an empty Done tab → the same with a lime tick, "Nothing practised yet". Both hide the background art.
- **Length limit** (2026-12-06, F11): the writing screen shows nothing about length until the text is over 5,000 characters; then a red "N characters over the 5,000 limit" appears under the box and "Correct text" (and ⌘↵) is disabled. A grey count from 4,000 was tried and declined (user's call).
- **Rows can't be hovered or clicked while streaming** (2026-12-06, F12): `data-disabled:pointer-events-none` on the row trigger.
- **Phone and accessibility** (2026-12-06, batch 4): on touch screens (`pointer-coarse:`) the view toggle is 36px, Copy and Keep mine / Use suggestion 40px, Feedback rows 45px and "Back" has a 46px hit area; desktop is unchanged. Opening a row scrolls it into view after 250 ms with `scroll-mb-32`, clear of the sticky chat bar (F5). Below `sm` the chat-bar chip drops "Tone:" (F17). Feedback rows have a solid 2px `ring` on keyboard focus and no longer jump sideways: the `focus-visible:after:border-ring` in `ui/accordion.tsx` was removed (F13). After Keep mine / Use suggestion, focus moves to the other button and a polite live region announces it (F14).
- **Polish pass** (2026-12-06, the critique's P3 items): the results headline says what was found, "4 changes to sound natural." or "Looks good: no changes needed." (F28). With **no changes** the Feedback column, its separator and the login note are left out, so the text sheet stands alone (user's call: "No changes needed - well done!" repeated the headline). The "Feedback" heading is 15px with no count, because the headline already has it (F23). No bullet dots in front of rows (F24). While suggestions stream in, each word in the sheet fades in with the lime fill, not clickable yet (F30). The caret sits 5px left of the text at the start of a line instead of covering the first letter, and is dimmed to 40% and still when the box isn't focused (F27). "Correct text" shows a quiet "⌘ ↵" ("Ctrl ↵" off Apple devices, hidden on touch screens) (F26). Declined: a darker placeholder (F25; the lighter `text-tertiary` stays) and a "Coming soon" for Log in (F29).
- **Tone menu** (2026-12-06, F10): each tone has a one-line description (`TONE_OPTIONS` in `tone-picker.tsx`, matching `TONE_INSTRUCTIONS`), and "Like me" is last, below a separator, with a grey "Needs login" tag. The menu is `w-72`.
- **The chat bar stays silent on messages it can't act on** (re-confirmed 2026-12-06): the critique's F4 proposed a placeholder saying what it can do and a toast for unsupported messages; the user declined both. Don't propose it again.
- **Icons are Lucide** (2026-12-03, user's rule): every icon goes through `icon.tsx`, which maps names to `lucide-react` icons with explicit `size-*` classes (shadcn's `[&_svg]:size-4` would otherwise resize them). Icons use `currentColor`. `public/icons/*.svg` is no longer used.
- **No conversation in the chat** (2026-12-03): a new text just replaces the one in the text sheet and a tone change shows in the picker. While /api/chat decides, the message stays in the input and the send button spins. A message the chat can't act on just stays in the box (the "for now I can…" line under the bar was removed at the user's request); errors and the "Like me" login message show as a toast.

## How the OpenAI corrector works

- **Model:** `gpt-6.2-astra` (OpenAI's recommended default as of 2026-12-01), Responses API via the official `openai` package, reasoning effort `medium`, `max_output_tokens` 16,000, `store: false`. One 45 s attempt, no retries (fits the route's 60 s `maxDuration`). A new client is created per request, so a rotated key in `.env.local` applies without a restart. `gpt-6.2-sol` is the cheaper everyday option if cost or latency matters; it's the `DEFAULT_MODEL` constant. `OPENAI_MODEL` and `OPENAI_REASONING_EFFORT` in `.env.local` override model and effort, for experiments.
- **Latency is about 8–10 s and settings barely change it.** Measured on the sample text, two runs each (2026-12-01): astra medium 8.8–9.2 s, astra low 8.5–8.9 s, sol medium 8.9–10.0 s, sol low 7.5–7.9 s. Sol also ignored the summary format once ("Use i for a duration"). A 2,100-character text took 10–14 s. That's why the app streams instead (below).
- **Streaming** (2026-12-01): the route streams one JSON event per line: `suggestion` as soon as the model has finished writing one and it's been placed in the text, then `done` with the complete result (which replaces what was streamed), or `error`. `json-stream.ts` spots finished items in the partial JSON; `createLocator` places them in order, and the final result is built from the same locator, so streamed and final suggestions are identical (same ids). On the sample text the first suggestion arrives at about 4 s, the rest every 1–2 s, done at about 9 s. If the client goes away ("New text", another tone), `request.signal` aborts the OpenAI call. The mock streams too, one suggestion every 250 ms.
- **Refusals and cut-offs:** a `refusal` content part, or `status: "incomplete"` with reason `content_filter`, ends the stream with an `error` event ("This text couldn't be corrected."); `max_output_tokens` with "This text is too long to correct in one go."
- **Output:** structured outputs (`text.format` with `type: "json_schema"`, `strict: true`) with `is_swedish`, `detected_language`, `suggestions[]` and `tip`. Each suggestion has `category` (one of `SUGGESTION_CATEGORIES`), `original`, `context`, `replacement`, `summary`, `explanation`, `example`. Strict mode needs every property in `required` and `additionalProperties: false`, so "none" is an empty string, not a missing field.
- **Offsets are computed on the server**, not by the model. The model quotes `original` exactly, plus `context` (the phrase with a few neighbouring words), and lists suggestions in reading order. `locateSuggestions` finds the context first and the phrase inside it, searching from where the previous match ended; without a usable context it searches for the phrase alone. The context matters: with the phrase alone, the sample text's "min nya projekt" fix landed on the earlier "min chef". Suggestions that don't match the text, change nothing, or overlap a taken span are dropped.
- **Text is NFC-normalised** in the route before correcting, so pasted decomposed å/ä/ö still match the model's quotes. `originalText` in the response is the normalised text.
- **Tone** goes into the user message with a one-line instruction per tone; tone-only rewording uses the `style` category (row label "Tone").
- The user's text is wrapped in `<text>` tags and the prompt says never to follow instructions inside it.
- **Errors:** invalid input (empty, too long, unknown tone, bad JSON) gets a plain JSON `{ error }` with a 400/413 before any streaming. Everything after that arrives as an `error` event inside the 200 stream, with a message for the user: rate limits ("Rätta is busy…"), a bad key ("Correction isn't available right now."), anything else ("Something went wrong…"). Unexpected errors are logged on the server with `[api/correct]`.

## Next steps, in priority order

1. **Test the OpenAI path more widely.** The sample text, English text and the Professional tone work. Still to try: gibberish, the Neutral and Warm tones, a full 5,000-character text, and real writing from learners. Check the quality of the explanations and how often suggestions get dropped by `locateSuggestions` (log the counts if it looks lossy).
2. **Protect the route before deploying.** `/api/correct` is open: anyone who finds it can spend API credit. Add rate limiting (per IP or per session) and/or require login.
3. **Chat box: UI polish next** (decided 2026-12-03), then rate limiting (step 2) on both `/api/correct` and `/api/chat`. The chat answers no questions about corrections yet (out of scope for now).
4. **An eval set** of learner texts with expected corrections, so prompt changes can be measured instead of eyeballed.
5. **Auth.** In progress: see **Login** above.
6. **Figma is behind the code.** These states have no design yet:
   - The explanation card and Keep mine / undo
   - The Corrected/Original switch and the highlighted, clickable words in the Original view
   - Loading, error, "no changes" and "not Swedish" states
   - The new headline and the top alignment
   - Lime hover on ghost buttons, lime focus on the chat box, and the removed "Copy text" button
7. **Smaller items:**
   - Olive text colour (`#4f5c00`) isn't a token; the code uses `text-lime-700`.
   - **`--surface-sheet` (`#f4f3ef`, the results text sheet) isn't in Figma yet** (user's pick 2026-12-03), in `globals.css`. Add it to the Figma Semantic collection; its dark value is a placeholder. The tip card had no border and the `surface-sheet` grey from 2026-12-06 to 2026-12-09 (now a lime tint) (F31: a bordered card inside the results card read as a box in a box); before that it was white with the `border` token, and a blush `#fbefef` tip was tried and replaced on 2026-12-03.
   - No dark-mode design yet.
   - "Keep all mine" / reset was not built.
   - The Rätta scan (`paper-texture.png`, 655×1024) looks soft on large screens; a higher-resolution original would help.
   - Next warns that the background art is the LCP image.
   - **Earlier "not Swedish".** `is_swedish` is the first field the model writes, so the route could send it before the rest. Today it arrives with `done` (about 3 s for an English text).
   - **The mock's streaming path hasn't been run** (a key has been set since streaming was added). Remove the key from `.env.local` briefly to check it.
   - **Category labels for tone changes.** With the Professional tone, "rolig → givande" came back as Agreement (now labelled "Word ending"), though it's really a word change for the tone.

## Gotchas found along the way

- **`ui/card` drops its bottom padding** when any descendant is a card footer (`has-data-[slot=card-footer]:pb-0`). The open explanation card has one, so the results card overrides it with `has-data-[slot=card-footer]:pb-8 sm:…:pb-9`. Removing that override makes the chat bar sit on the card's bottom edge whenever an explanation is open.

- **Custom caret** (`text-editor.tsx`): the native caret is hidden and a bar is positioned by measuring a hidden mirror of the text. If you change the textarea's font, padding or wrapping, change the mirror's to match (they share the `TEXT` class string).
- **Animation name clash:** `tw-animate-css` already defines `caret-blink`. The custom one is `text-caret-blink` / `animate-text-caret`.
- **`leading-normal` is 1.5 in Tailwind**, not CSS `normal`. Figma's "normal" line height needs `leading-[normal]`; this is what makes the feedback rows 38px.
- **Bricolage Grotesque loads with the `opsz` axis.** Without it, headlines set about 4% wider than in Figma.
- **Background art** is one group scaled with `max(vw, vh)`. The scan is stretched to fill its box (`object-fill`) on purpose, because that's how Figma renders it.
- **Icons are Lucide**, via `<Icon name="…" />`. Add new ones to the map in `icon.tsx` with a size class.
- **Turbopack dev sometimes serves stale CSS** after edits to `globals.css` (new classes missing, tokens undefined so SVG fills turn black). Touching the file isn't always enough: stop the dev server, `rm -rf .next/dev .next/cache/turbopack`, start it again.
- **Session reads need `connection()`.** `getCurrentUser()` calls `await connection()` first; without it, `getClaims()` (which uses `Date.now()`) breaks prerendering under Cache Components.
- **Testing UI states the mock can't produce** (not Swedish, API errors): in the browser, replace `window.fetch` with a stub that returns the JSON you want for `/api/correct`. That's how those states were checked.
- **Playwright viewport:** fixed `browser_resize` sizes leave blank strips in the window the user watches. Close the browser after checking at a fixed size.
- **SVG draw-on:** `strokeDasharray={1}` is set as an attribute in `paper-correction.tsx`, not a Tailwind class; the class kept vanishing from stale dev CSS and the strokes showed as dots.
- **Playwright screenshots can lag behind the page.** Several times a screenshot showed an earlier frame than the DOM. When a screenshot looks wrong, read the DOM (`browser_evaluate`) before assuming a bug.
- **Trying model settings without editing code:** set `OPENAI_MODEL` / `OPENAI_REASONING_EFFORT` in `.env.local`. To call the corrector from a script, run it with `npx tsx --conditions=react-server` (the module imports `server-only`).

## Verification status

- **Checked in a browser** against Figma at 1280×832: positions, row heights and headline width match. Also checked at 1920 and 390 wide, and the full click-through of correct, expand, accept, keep mine, undo and the tone menu (before 2026-12-01; Accept has since been removed).
- **Headline and top alignment** (2026-12-01): checked at 1280×832 and 390 wide. The headline fits on one line; the text sheet, separator and Feedback column share a top edge (all at y=281), and expanding an explanation doesn't move the text sheet. Nothing needed fixing.
- **API route** (2026-12-01): validation errors (empty text, unknown tone, bad JSON, over 5,000 chars) return the right status and message. The sample text ran end to end in the browser through `/api/correct` (mock path, before streaming and before Accept was removed).
- **Error and "not Swedish" UI** (2026-12-01): checked in the browser with a stubbed `fetch` (429 on tone change, English, gibberish). No console errors.
- **`locateSuggestions`**: checked with throwaway scripts (repeated phrases with and without `context`, bad context, out-of-order, overlaps, misses, no-ops). There's no test suite to put it in yet.
- **OpenAI backend** (2026-12-01): `tsc` and `eslint` pass. The sample text ran end to end in the browser through `gpt-6.2-astra`: the same four corrections as the mock, at the right positions, with sensible explanations and a tip. Keep mine, undo and the copy-ready text all work. An English text showed "This looks like English." No console errors.
- **Review pass** (2026-12-01): a text with the same mistake in different sentences ("sedan två år … sedan fem år", "min nya hus … min nya jobb") gets every occurrence flagged at the right position. Known limit: when a whole paragraph is pasted ten times, the model flags each mistake only once, even though the prompt says to flag every occurrence.
- **Corrected/Original views and Keep mine + undo** (2026-12-01): checked in the browser on the live model with the sample text. Corrected is the default and unmarked; the open suggestion is highlighted in both views; Keep mine puts "min" back, the undo arrow restores "mitt"; Original shows the text as typed. No console errors.
- **Streaming** (2026-12-01): checked on the live model in the browser and with curl. Events arrive at about 4.0, 5.3, 6.9 and 8.6 s, done at 9.2 s, with ids matching the final result. The streaming screen, the switch to the corrected text, a streamed Professional tone change (7 suggestions) and "New text" mid-stream (back to the editor, no error) all work. English text gives "This looks like English" at 2.7 s. Invalid input still gets a plain JSON 4xx. No console errors. The JSON scanner was checked with a throwaway script (braces, brackets and quotes inside strings, chunk sizes 1–1000). The mock's streaming path wasn't run (a key is set).
- **Original highlights / plain Corrected** (2026-12-01, since replaced, see the next entry): in the browser, Corrected had no buttons in the text; Original highlighted sedan, jag gick, min and rolig, outlined the open one, shows a dotted underline for a kept one, and leaves word spacing unchanged (the highlight's padding is cancelled by a negative margin).
- **Batch 1 of the Impeccable critique** (2026-12-06): checked in the browser at 1280×832 and 390×844 on the mock. Corrected underlines i, gick jag, mitt and roligt with no fill on hover; clicking "mitt" or "gick jag" opens its row and stays in Corrected; a kept "min" has a dotted underline and reopens "min · kept"; rows read "sedan → i", "jag gick → gick jag", "min → mitt"; the kept card has no strikethrough. Both views use the same lime and underline position. Not checked: a suggestion longer than 32 characters (the summary fallback). The critique itself is in `.impeccable/critique/`.
- **Batch 2 of the Impeccable critique** (2026-12-06): checked in the browser at 1280×832 and 390×844 on the mock. Copy copies the corrected text and shows "Copied" for about 2 s; the chip reads "Tone: Original"; the tone menu shows descriptions with "Like me" last on both screens; "As written" in the toggle; the login note is grey, and at 390 it sits under the tip. Known: at 390 the longer chip leaves the chat input narrower (F17, batch 4).
- **Batch 3 of the Impeccable critique** (2026-12-06): checked in the browser at 1280×832 on the mock. Rows have `pointer-events: none` while streaming; keeping "min" then switching to Warm keeps "min · kept" (the mock returns the same suggestions for every tone, so a tone that rewrites the span differently wasn't tested); "Use suggestion" restores "min → mitt"; "Edit this text" opens the editor with the corrected text and the kept "min"; nothing shows at 4,500 or 5,000 characters, "366 characters over the 5,000 limit" at 5,366, with the button and ⌘↵ blocked.
- **Batch 4 of the Impeccable critique** (2026-12-06): checked in the browser at 1280×832 and in an emulated touch phone at 390×844 (the sizes in the entry above were measured there); the user also tried the results screen and found nothing. On the phone, tapping "roligt" put the open row's bottom at 716px with the bar at 762px; the chat input is 111px wide (was 82). Keyboard: focus ring is solid burgundy, the row summary doesn't move on focus, focus goes Keep mine → Use suggestion → Keep mine. Not checked on a real phone or with a real screen reader.
- **Batch 5 of the Impeccable critique** (2026-12-06): checked in the browser at 1280×832 and 1920×1080. The card's top stays at y=92 while streaming, when done and with a row open; the bar is 36px under the content; with the sample text pasted six times the bar sticks to the bottom of the screen (bottom at 808 of 832) and comes to rest inside the card at the end. All 21 P1–P2 findings are done or declined (F4); the P3 items were done in the polish pass below, except F25 and F29 (declined).
- **Polish pass** (2026-12-06): checked in the browser at 1280×832 on the mock. Headline "4 changes to sound natural." with 4 rows; "Hej! Jag bor i Stockholm." gives "Looks good: no changes needed." with no Feedback column and no login note; "sedan" lights up while streaming; the caret is at -5px at index 0 and at 40% opacity, not blinking, when unfocused; the button shows "⌘ ↵". No console errors or warnings. Not checked on Windows (the "Ctrl" label) or on a touch screen (hint hidden).
- **Lime ghost hover, chat box last, "Copy text" removed, same art on both screens** (2026-12-01): in the browser, the chat box is hidden during "Checking your text…" and appears after; focused, its border is lime-300; the copy icon's hover settles on the lime highlight (`#edf1b0`); "Copy text" is gone; asking the chat "make it warmer" re-runs the correction and the conversation survives it; the results screen loads `print-disc.png` and `paper-texture.png`. No console errors.
- **Changes made outside these sessions** (the chat composer and `mock-chat.ts`, the `results` art variant, the results card's smaller top padding, edits to `tone-picker.tsx` and `feedback-list.tsx`): only the parts above were checked. The chat's question and new-text paths weren't tried.
- **Not checked:** gibberish, the Neutral and Warm tones, refusals and a full 5,000-character text against the live model; the mock's streaming path.
- **Chat on the live model** (2026-12-03): curl and browser. "make it warmer" (3.7 s), "kan du göra det mer formellt?" → professional, a pasted text → new text unchanged, "check this one in a professional tone: …" → only the text extracted and corrected in Professional, a question and a prompt injection → "for now I can…", empty → 400. In the browser the tone change keeps the conversation, the new text resets it and the picker shows the new tone. Chat calls take 2–4 s (once 6 s), effort `low`. No console errors. Not checked: the mock path, the "Like me" block, chat errors in the UI.
