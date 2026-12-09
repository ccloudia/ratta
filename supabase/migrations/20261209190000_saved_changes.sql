-- My library: one row per change Rätta made in a logged-in user's text.
-- Each person can only see and change their own rows (row-level security).
create table public.saved_changes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The sentence as the user wrote it, and where the changed words start in it.
  sentence text not null,
  change_start integer not null check (change_start >= 0),
  original text not null,
  replacement text not null,
  category text not null,
  explanation text not null,
  example text,
  -- Set once the card is practised to "Done" (Practice isn't built yet).
  mastered_at timestamptz,
  created_at timestamptz not null default now(),
  -- Correcting the same text again (e.g. after a tone change) adds nothing new.
  unique (user_id, sentence, change_start, replacement)
);

create index saved_changes_user_created on public.saved_changes (user_id, created_at desc);

alter table public.saved_changes enable row level security;

create policy "Read own saved changes" on public.saved_changes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own saved changes" on public.saved_changes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own saved changes" on public.saved_changes
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own saved changes" on public.saved_changes
  for delete to authenticated using ((select auth.uid()) = user_id);
