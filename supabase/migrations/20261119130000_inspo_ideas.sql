-- Inspo: a private backlog of ideas to journal about, captured during the week.
-- Each idea belongs to one user, may borrow one of the prompt categories, and
-- is "done" once `completed_at` is set.

create table public.inspo_ideas (
  id integer generated always as identity primary key,
  -- Defaults to the caller so the app never sends it; RLS still checks it.
  user_id uuid not null default auth.uid(),
  title text not null,
  description text,
  category_id integer,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fk_inspo_ideas_users foreign key (user_id)
    references auth.users (id) on delete cascade,
  constraint fk_inspo_ideas_categories foreign key (category_id)
    references public.categories (id) on delete set null,
  constraint inspo_ideas_title_length check (char_length(title) between 1 and 120),
  constraint inspo_ideas_title_trimmed check (title = btrim(title)),
  constraint inspo_ideas_description_length check (char_length(description) between 1 and 2000),
  constraint inspo_ideas_description_trimmed check (description = btrim(description))
);

create index inspo_ideas_user_id_created_at_idx
  on public.inspo_ideas (user_id, created_at desc);

create index inspo_ideas_category_id_idx on public.inspo_ideas (category_id);

-- Row-Level Security ----------------------------------------------------------
-- Ideas are private: a user reads and changes only their own.

alter table public.inspo_ideas enable row level security;

create policy "Users can read their own ideas" on public.inspo_ideas
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users can add their own ideas" on public.inspo_ideas
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users can update their own ideas" on public.inspo_ideas
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own ideas" on public.inspo_ideas
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Supabase grants every privilege on new public tables by default; narrow them
-- to the columns the Inspo page edits. `user_id` is never writable, so an idea
-- can't be created for, or moved to, someone else.
revoke all on public.inspo_ideas from anon, authenticated;
grant select, delete on public.inspo_ideas to authenticated;
grant insert (title, description, category_id) on public.inspo_ideas to authenticated;
grant update (title, description, category_id, completed_at) on public.inspo_ideas to authenticated;

-- Triggers --------------------------------------------------------------------

create trigger inspo_ideas_set_updated_at
  before update on public.inspo_ideas
  for each row execute function public.set_updated_at();

-- Ideas are user-generated content, so inserts are rate-limited per user, and
-- the backlog has a ceiling. The custom SQLSTATEs let the app tell the two apart.
-- Runs as the caller, so the counts only ever see the caller's own rows.
create function public.enforce_inspo_idea_limits()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.inspo_ideas
    where user_id = new.user_id and created_at > now() - interval '1 minute'
  ) >= 20 then
    raise exception 'Too many ideas added in the last minute'
      using errcode = 'IN429';
  end if;

  if (
    select count(*) from public.inspo_ideas where user_id = new.user_id
  ) >= 1000 then
    raise exception 'The idea backlog is full'
      using errcode = 'IN413';
  end if;

  return new;
end;
$$;

create trigger inspo_ideas_enforce_limits
  before insert on public.inspo_ideas
  for each row execute function public.enforce_inspo_idea_limits();
