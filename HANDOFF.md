# Rätta: handoff

_Last updated 2026-12-15. Older notes are in the git history of this file._

Rätta helps people sound like themselves in Swedish. You write a text, and Rätta corrects it and explains each change. Every change is applied unless you choose to keep your own words.

**Status:** live at **https://ratta-six.vercel.app** since 2026-12-15. Writing, correcting, Learn, Practice, Personalize and login are all built. There is no automated test suite.

- **What the product is and who it's for:** [PRODUCT.md](PRODUCT.md)
- **How it looks and moves:** [DESIGN.md](DESIGN.md)
- **This file:** how it runs, the decisions behind it, and what's left

## What's left

1. **Figma:** the empty Library frame (`427:925`) still has the old text. The app says "Check a Swedish text and your corrections will be saved here, ready to practise."
2. **Correction quality:** try real learner writing. Check the explanations, and how often a suggestion is dropped because it can't be found in the text. Gibberish, every tone except "Like me" and a full 5,000-character text were tried on 2026-12-15 and worked.
3. **A set of learner texts with expected corrections**, so a change to the prompt can be measured.
4. **Later, if wanted:** .docx and .pdf files in Personalize (today: paste or .txt), and dark mode (not designed).
5. **Clean-up:** nothing uses `public/icons/` any more, and `README.md` is still the Next.js starter text.

## Run it

```bash
npm run dev   # http://localhost:3000
```

This is Next.js 16, which differs from older versions. Read [AGENTS.md](AGENTS.md) before writing code.

Keys live in `.env.local`, which git ignores:

| Name | For | On Vercel |
|---|---|---|
| `OPENAI_API_KEY` | Corrections and reading writing samples. Server only | Yes |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Login and saved data | Yes |
| `SUPABASE_SECRET_KEY` | Counting the daily limits. Server only; it bypasses all database rules | Yes |
| `SUPABASE_DB_PASSWORD` | Applying database changes from this computer | No |
| `RATTA_MOCK=1` | Optional: free practice corrections instead of OpenAI | Never |
| `OPENAI_MODEL`, `OPENAI_REASONING_EFFORT` | Optional: try other settings | No |

Local corrections use OpenAI and cost money unless `RATTA_MOCK=1` is set. The mock knows four rules, ignores the tone and never says "not Swedish". The response header `x-ratta-corrector` says which one ran. This text shows all four:

> Hej! Jag har bott i Sverige sedan tre år och jobbar som designer. Igår jag gick till ett möte med min chef och vi pratade om min nya projekt. Jag tycker att det var mycket rolig, och jag ser fram emot att börja!

## Put it online

**Every push to `main` goes live by itself.** Vercel (project `ratta`, functions in Stockholm) is connected to the GitHub repo `ccloudia/ratta`. Before pushing, run:

```bash
npx tsc --noEmit && npx eslint src && npm run build
```

Database and login settings are **not** part of a push. Apply them separately, before the code that needs them:

```bash
# Tables: supabase/migrations/ (load SUPABASE_DB_PASSWORD from .env.local first)
supabase db push --remote=pchkctkdayzvjpfqclvn -p "$SUPABASE_DB_PASSWORD" --dry-run
supabase db push --remote=pchkctkdayzvjpfqclvn -p "$SUPABASE_DB_PASSWORD" --yes

# Login settings: supabase/config.toml
supabase config diff --remote=pchkctkdayzvjpfqclvn
supabase config push --remote=pchkctkdayzvjpfqclvn --yes
```

There is one Supabase project, so local work uses the **live** database and real accounts.

If the web address changes, update `supabase/config.toml` too, or the links in emails will break.

## How it works

### Correcting

1. `use-correction.ts` sends the text and tone to `/api/correct`.
2. The route checks the input (at most 5,000 characters) and the daily limit.
3. OpenAI (`gpt-6.2-astra`, medium effort) returns suggestions. Each is sent on as soon as it's ready: the first after about 4 seconds, all of them after 8–10.
4. The model quotes the words it wants to change, and `locate.ts` finds them in the text. Suggestions that can't be found, change nothing or overlap are dropped.
5. If the user is logged in, the changes are saved to Learn just before the result is sent.

- A faster model or lower effort saved only a second or two when measured on 2026-12-01, which is why results stream.
- The user's text is marked as text in the prompt, with a rule never to follow instructions inside it. OpenAI is asked not to store it.
- A long text full of mistakes can take almost a minute (4,900 characters with 92 mistakes: 55 seconds).

### Daily limits

Set in `src/lib/usage.ts` and counted in the `usage_counts` table. A day starts at midnight in Sweden.

| | Logged out | Logged in |
|---|---|---|
| Corrections (each new text, edit or tone) | 10 | 50 |
| Saving new writing samples | – | 10 |

Everyone together: 500 a day. Logged-out people are counted by internet connection, stored scrambled, so people on the same network share the 10. Online, nothing is corrected if the secret key is missing. If counting itself fails, the correction goes ahead.

### Login

- Email and password through Supabase. Emails are sent from a separate Gmail account, set up in the Supabase dashboard.
- The email templates use `token_hash` links so they work in any browser. Don't change them back to the default link.
- `getCurrentUser()` in `src/lib/auth.ts` is the only place that reads the login. Anything that calls it while a page renders must sit inside `<Suspense>`.
- Each person can read and change only their own rows; the database enforces this.

## Where things are

| Path | What |
|---|---|
| `src/app/(app)/page.tsx`, `ratta-app.tsx` | Correct: switches between writing and results |
| `src/hooks/use-correction.ts` | All state for writing, correcting and reviewing |
| `writing-card.tsx`, `text-editor.tsx`, `tone-picker.tsx` | Writing screen. `writing-card.tsx` also has the working ä |
| `results-card.tsx`, `suggestion-view.tsx`, `view-toggle.tsx` | Results: the text |
| `feedback-list.tsx`, `suggestion-actions.tsx`, `tip-card.tsx` | Results: the corrections |
| `src/app/api/correct/route.ts`, `src/lib/correction/` | The corrector, the mock and the shared types |
| `src/app/(app)/learn/`, `library.tsx`, `library-notebook.tsx`, `src/lib/library.ts` | Learn: saved corrections |
| `src/app/learn/practice/`, `practice.tsx`, `src/lib/practice.ts` | Practice, and what counts as a right answer |
| `src/app/(app)/personalize/`, `src/app/personalize/actions.ts`, `voice.tsx`, `src/lib/voice.ts` | Personalize: writing samples and instructions for "Like me" |
| `src/app/login/`, `auth-form.tsx`, `auth-layout.tsx`, `src/app/auth/confirm/` | Login, sign-up and password reset |
| `src/app/(app)/layout.tsx`, `site-header.tsx`, `section-nav.tsx` | The header and menu shared by Correct, Learn and Personalize |
| `account-menu.tsx`, `wordmark.tsx`, `icon.tsx` | Shared pieces |
| `src/app/styleguide/` | Style guide, only on your own computer |
| `supabase/migrations/` | `saved_changes`, `voice_profiles`, `usage_counts` |

File names without a folder are in `src/components/ratta/`.

## Decisions to keep

**Correcting**
- There is no Accept button. Changes are applied unless the user presses "Keep mine", which also takes the change out of Learn. Kept words stay kept when only the tone changes.
- The text stays editable after a correction. Enter corrects, Shift + Enter makes a new line. On touch screens Return makes a new line, and the lime button corrects.
- While Rätta works, the lime button shows an ä with hopping dots.
- Nothing is shown about length until a text is over the limit.
- Capital letters alone are never corrected.
- The chat box was removed on 2026-12-13. A result is changed by editing the text or picking a tone.

**Learn and Practice**
- Tone changes aren't saved, because they aren't mistakes.
- There are no tabs or "done" list: a correction answered right in Practice leaves Learn.
- Answers ignore capitals, commas, quote marks and the final full stop, unless the punctuation is what was corrected.
- The end screen has no progress bar.

**Personalize**
- It's a plain settings page. The user's own instructions go to the corrector as written; only writing samples are analysed.
- "Like me" needs login. Without a profile it corrects like "Original".

**Design**
- All text is Lora or Inter. Bricolage Grotesque is only for the logo, the avatar letter and the working ä.
- Figma values win. Gaps use generated shades or shadcn defaults.
- Every icon comes from Lucide, through `icon.tsx`. Nothing is set in italics.

## Figma

File "rätta", key `YQx163Kn2jn41h2cXM8uCc`.

| Screen | Node |
|---|---|
| Write | `322:742` |
| Results | `331:432` |
| Learn, and its empty state | `399:863`, `427:925` |
| Practice end screen | `440:939` |
| Log in | `414:923` |
| Favicon | `528:1201` |

**Where the code differs on purpose:** the empty Library text (see "What's left"), and Learn on phones, where the notes sit below the list because there is no phone design.

## Good to know when changing things

- **Old styles keep showing** after an edit to `globals.css`: stop the dev server, run `rm -rf .next/dev`, and start it again. Restarting alone isn't always enough.
- **The text cursor is drawn by hand** in `text-editor.tsx`, by measuring a hidden copy of the text. Both share the same type styles; change them together.
- **`ui/card` drops its bottom padding** when it contains a card footer. `writing-card.tsx` overrides this.
- **The logo uses the `opsz` setting** of Bricolage Grotesque. Without it the word comes out wider than in Figma.
- **The test browser (Playwright)** may be logged in to a real account. Use a fresh context for logged-out checks, and close it afterwards.
- **States the mock can't show** (errors, "not Swedish"): intercept `/api/correct` in the test browser and return the answer you need.
- **Design reviews** are saved in `.impeccable/critique/`. The findings from 2026-12-14 are all fixed or closed.
