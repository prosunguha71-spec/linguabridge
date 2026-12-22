-- LinguaBridge database, Part 2 (run in Supabase SQL Editor, after schema.sql)

-- 1. Users can edit only these columns. teach_verified is now set by the server only.
revoke update on public.profiles from authenticated;
grant update (full_name, city, teach_language, learn_language) on public.profiles to authenticated;

-- 2. Changing the teaching language removes the badge
create or replace function public.reset_verified_on_language_change()
returns trigger language plpgsql as $$
begin
  if new.teach_language is distinct from old.teach_language then
    new.teach_verified := false;
  end if;
  return new;
end;
$$;

drop trigger if exists reset_verified on public.profiles;
create trigger reset_verified before update on public.profiles
  for each row execute function public.reset_verified_on_language_change();

-- 3. Voice test results (scores only, no audio and no transcript are stored)
create table if not exists public.voice_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null,
  reading_score int not null,
  speaking_score int not null,
  total_score int not null,
  passed boolean not null,
  feedback text,
  created_at timestamptz not null default now()
);
create index if not exists voice_tests_user_time on public.voice_tests (user_id, created_at);

alter table public.voice_tests enable row level security;
drop policy if exists "users read own tests" on public.voice_tests;
create policy "users read own tests" on public.voice_tests
  for select to authenticated using (auth.uid() = user_id);

-- 4. Clear any badges set while testing Part 1 (nobody was verified yet)
update public.profiles set teach_verified = false;
