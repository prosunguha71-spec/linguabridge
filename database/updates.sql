-- Run after all_in_one.sql and realtime_policies.sql. Safe to run again.
alter table public.profiles add column if not exists is_adult boolean not null default false;
alter table public.profiles add column if not exists level_done int not null default 0;
alter table public.profiles add column if not exists common_languages text[] not null default '{}';
grant update (common_languages) on public.profiles to authenticated;
grant update (level_done) on public.profiles to authenticated;

create or replace function public.is_adult(uid uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select is_adult from profiles where id = uid), false) $$;

drop policy if exists "adults send to adults" on public.messages;
create policy "adults send to adults" on public.messages
as restrictive for insert to authenticated
with check (public.is_adult(auth.uid()) and public.is_adult(receiver_id));

drop policy if exists "only adults read chat" on public.messages;
create policy "only adults read chat" on public.messages
as restrictive for select to authenticated using (public.is_adult(auth.uid()));

drop policy if exists "only adults use calls" on realtime.messages;
create policy "only adults use calls" on realtime.messages
as restrictive for all to authenticated
using (public.is_adult(auth.uid())) with check (public.is_adult(auth.uid()));

drop policy if exists "children are hidden" on public.profiles;
create policy "children are hidden" on public.profiles
as restrictive for select to authenticated
using (id = auth.uid() or (public.is_adult(id) and public.is_adult(auth.uid())));
