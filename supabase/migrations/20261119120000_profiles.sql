-- Profiles: the personal data a signed-in user can edit, one row per auth user.
-- A trigger creates the row on sign-up, seeded from the identity provider
-- (Google sends `full_name` and `avatar_url` in the user metadata).

create table public.profiles (
  id uuid primary key,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fk_profiles_users foreign key (id) references auth.users (id) on delete cascade,
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 50),
  constraint profiles_display_name_trimmed check (display_name = btrim(display_name))
);

-- Row-Level Security ----------------------------------------------------------
-- A user reads and updates only their own row. Rows are created by the sign-up
-- trigger and removed with the auth user, so there are no insert/delete grants.

alter table public.profiles enable row level security;

create policy "Users can read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "Users can update their own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Supabase grants every privilege on new public tables by default; narrow them
-- so a user can only ever change the columns the profile page edits.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Triggers --------------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- SECURITY DEFINER because the sign-up runs as the auth service, which has no
-- grants on public tables; an empty search_path keeps every name explicit.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    nullif(btrim(left(btrim(coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      ''
    )), 50)), ''),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users who signed up before this migration get a profile too.
insert into public.profiles (id, display_name, avatar_url)
select
  users.id,
  nullif(btrim(left(btrim(coalesce(
    users.raw_user_meta_data ->> 'full_name',
    users.raw_user_meta_data ->> 'name',
    ''
  )), 50)), ''),
  users.raw_user_meta_data ->> 'avatar_url'
from auth.users as users
on conflict (id) do nothing;
