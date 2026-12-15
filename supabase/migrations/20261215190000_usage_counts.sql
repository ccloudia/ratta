-- Daily limits on what costs money at OpenAI: one row per person (or
-- connection, scrambled) per day, plus one "total" row for everyone.
-- Only the server can touch it, with the secret key: no policies on purpose.
create table public.usage_counts (
  day date not null,
  key text not null,
  count integer not null default 0,
  primary key (day, key)
);

alter table public.usage_counts enable row level security;
revoke all on public.usage_counts from anon, authenticated;

-- Counts one use. Returns null when it's allowed, "own" when this person has
-- used up their day, or "total" when everyone together has.
create function public.count_use(p_key text, p_limit integer, p_total_limit integer)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Europe/Stockholm')::date;
begin
  delete from public.usage_counts where day < today - 7;

  insert into public.usage_counts as u (day, key, count) values (today, p_key, 1)
    on conflict (day, key) do update set count = u.count + 1 where u.count < p_limit;
  if not found then return 'own'; end if;

  insert into public.usage_counts as u (day, key, count) values (today, 'total', 1)
    on conflict (day, key) do update set count = u.count + 1 where u.count < p_total_limit;
  if not found then return 'total'; end if;

  return null;
end;
$$;

revoke all on function public.count_use(text, integer, integer) from public, anon, authenticated;
grant execute on function public.count_use(text, integer, integer) to service_role;
grant select, insert, update, delete on public.usage_counts to service_role;
