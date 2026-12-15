# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Adults who live and work in Sweden and write Swedish as a second language, every day, for work and everyday life (emails, messages, notes to a manager). They already get by in Swedish; they want their writing to sound natural, not just correct.

## Product Purpose

Rätta helps people find the right Swedish words. You write or paste a text and get suggestions for more natural phrasing, each with an explanation. Success is a text the user can copy and send with confidence, and a little more Swedish learned each time.

## Positioning

Every change is explained: a short reason, a fuller explanation and an example, so the user learns from each correction instead of just accepting a rewrite. A grammar checker or a general chatbot can rewrite the text; Rätta makes each change understandable.

## Operating Context

- Core flow: write → "Correct text" → review the streamed suggestions → copy the corrected text.
- Used on desktop and phone, typically mid-task, with a real text the user is about to send.
- Results stream in over roughly 4–10 seconds; the interface has to feel calm while it waits.
- On the results screen, the text can be edited in place and corrected again, or cleared for a new one.
- Logged in, corrections are saved to Learn and can be practised.

## Capabilities and Constraints

- Suggestions are applied by default; "Keep mine" puts the user's words back, with undo. There is no Accept button.
- Two views of the text: Corrected (default, copy-ready, new words highlighted) and As written (the user's words, mistakes underlined).
- Tones: Original, Neutral, Warm, Professional, and "Like me" (needs login). Changing tone re-runs the correction.
- Accounts: email and password (Supabase), with email confirmation and password reset. Correcting works without an account.
- Learn (logged in): corrections are saved automatically, grouped by sentence. Tone rewordings aren't saved, and "Keep mine" takes a correction out.
- Practice: fill the gap where the mistake was. A right answer on the first try takes the correction off the list; a miss or "Show answer" brings it back next time.
- Personalize (logged in): writing samples (pasted or .txt, up to 20) and the user's own instructions shape the "Like me" tone. The instructions take priority.
- Capital letters alone are never corrected or marked wrong.
- Detects text that isn't Swedish and says so.
- Texts up to 5,000 characters.
- Terminology: "correction", "Keep mine", "tip", "tone". Sections: "Correct", "Learn", "Personalize". Spelling: "practise" (verb), "practice" (noun), "Personalize" with a z.
- Daily limits: 10 corrections logged out, 50 logged in, 500 for everyone together, and 10 saves of new writing samples (`src/lib/usage.ts`).
- Not built yet: Word and PDF samples.
- Stack: Next.js 16 (App Router, breaking changes; see AGENTS.md), Tailwind, shadcn-style components, Lucide icons, OpenAI on the server.

## Brand Commitments

- Name: Rätta (logo set in lowercase, "rätta").
- Headline: "Sound like yourself in Swedish."
- The Figma file "rätta" (key `YQx163Kn2jn41h2cXM8uCc`) is the design source; its tokens win, synced into `src/app/globals.css`. See HANDOFF.md for where the code deliberately differs.
- All icons come from Lucide via `src/components/ratta/icon.tsx`.
- UI copy is in English; the user's text is in Swedish.

## Evidence on Hand

- Cut-paper print art exported from Figma: `public/art/`.
- A sample learner text in HANDOFF.md.
- No user research, testimonials, customer names or metrics yet. Don't invent them.

## Product Principles

1. Explain every change. A suggestion without a reason isn't finished.
2. The user's voice comes first: improve the text without taking it over.
3. Natural over merely correct.
4. Calm while waiting: show progress honestly as results stream in.
