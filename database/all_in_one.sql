-- LinguaBridge: complete database setup (safe to run more than once).
-- Paste ALL of this in Supabase -> SQL Editor -> Run.

-- LinguaBridge database, Part 1
-- Run in Supabase: SQL Editor -> New query -> paste -> Run

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  city text,
  teach_language text,
  learn_language text,
  teach_verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "logged-in users can read profiles" on public.profiles;
create policy "logged-in users can read profiles"
  on public.profiles for select to authenticated using (true);

drop policy if exists "users can update their own profile" on public.profiles;
create policy "users can update their own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id);

-- NOTE (Part 2): users must not be able to set teach_verified themselves.
-- We lock that column down when we build the voice test.

-- Create a profile row automatically when someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'New user'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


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



-- LinguaBridge database, Part 3 (run after part2.sql)

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);
create index if not exists messages_pair_time on public.messages (sender_id, receiver_id, created_at);

alter table public.messages enable row level security;

drop policy if exists "read own messages" on public.messages;
create policy "read own messages" on public.messages
  for select to authenticated using (auth.uid() in (sender_id, receiver_id));

drop policy if exists "send as yourself" on public.messages;
create policy "send as yourself" on public.messages
  for insert to authenticated with check (auth.uid() = sender_id);

-- Live updates: new messages are pushed to the other person's browser
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;


-- LinguaBridge database, Part 4 (run after part3.sql)
-- Ratings and reports are read and written by the server only (no client policies).

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  rater_id uuid not null references auth.users(id) on delete cascade,
  rated_id uuid not null references auth.users(id) on delete cascade,
  stars int not null check (stars between 1 and 5),
  created_at timestamptz not null default now(),
  unique (rater_id, rated_id),
  check (rater_id <> rated_id)
);
alter table public.ratings enable row level security;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('spam', 'abuse', 'fake_teacher', 'other')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
