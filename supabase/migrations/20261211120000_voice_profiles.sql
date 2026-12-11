-- My voice: one row per user with the texts they shared, their own
-- description, and what Rätta made of it (used by the "Like me" tone).
-- Each person can only see and change their own row (row-level security).
create table public.voice_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- [{ "name": "Email to my boss", "text": "…" }], at most 20.
  texts jsonb not null default '[]'::jsonb,
  description text not null default '',
  -- The analysis: a one-line summary, short habit labels, and instructions
  -- the corrector follows for "Like me".
  summary text not null,
  habits text[] not null default '{}',
  style_guide text not null,
  -- "Use as Like me": start corrections in the "Like me" tone.
  like_me_default boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.voice_profiles enable row level security;

create policy "Read own voice profile" on public.voice_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own voice profile" on public.voice_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own voice profile" on public.voice_profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own voice profile" on public.voice_profiles
  for delete to authenticated using ((select auth.uid()) = user_id);
