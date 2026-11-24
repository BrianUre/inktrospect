-- Prompt collections and community prompts.
--
-- A prompt on its own is just content. Every listing goes through a
-- collection: `collection_prompts` says which prompts a collection holds, and a
-- prompt may belong to several. Two collections exist for now: `app` (the
-- prompts we write) and `community` (prompts users submit). Moving a community
-- prompt into `app` later is one more membership row.
--
-- Community prompts:
-- - A signed-in user submits one through `submit_community_prompt`, which
--   creates the prompt, its content in the language the user wrote it in, and
--   its `community` membership in one step. Users never write to the prompt
--   tables directly, so nobody can add a prompt to `app`.
-- - It goes live at once, credited to the author's display name unless they
--   chose `is_anonymous`. The author is always recorded; anonymity only hides
--   them from other users.
-- - It reads only in its own language until it's translated. The
--   `untranslated_prompts` view lists visible prompts with missing languages.
-- - Signed-in users upvote (`prompt_votes`, counted into `prompts.vote_count`)
--   and report (`prompt_reports`). Three reports hide a prompt (`hidden_at`).
--   To review one in the dashboard: keep it with
--     delete from prompt_reports where prompt_id = <id>;
--     update prompts set hidden_at = null where id = <id>;
--   or remove it with `delete from prompts where id = <id>`.

-- Collections ------------------------------------------------------------------

create table public.collections (
  id integer generated always as identity primary key,
  slug varchar(50) not null,
  created_at timestamptz not null default now(),
  constraint collections_slug_unique unique (slug)
);

create table public.collection_prompts (
  collection_id integer not null,
  prompt_id integer not null,
  added_at timestamptz not null default now(),
  primary key (collection_id, prompt_id),
  constraint fk_collection_prompts_collections foreign key (collection_id)
    references public.collections (id) on delete cascade,
  constraint fk_collection_prompts_prompts foreign key (prompt_id)
    references public.prompts (id) on delete cascade
);

create index collection_prompts_prompt_id_idx on public.collection_prompts (prompt_id);
create index collection_prompts_collection_id_added_at_idx
  on public.collection_prompts (collection_id, added_at desc);

insert into public.collections (slug) values ('app'), ('community');

-- Every prompt that exists so far is ours. (Locally the seed runs after the
-- migrations and adds its own prompts to `app`.)
insert into public.collection_prompts (collection_id, prompt_id, added_at)
select collections.id, prompts.id, prompts.created_at
from public.prompts
cross join public.collections
where collections.slug = 'app';

-- Prompts: authorship, moderation and votes -------------------------------------

alter table public.prompts
  add column author_id uuid,
  add column is_anonymous boolean not null default false,
  -- The language the prompt was written in; null for prompts older than this.
  add column original_language public.language,
  add column hidden_at timestamptz,
  add column vote_count integer not null default 0,
  -- A prompt outlives its author's account: it stays up, uncredited.
  add constraint fk_prompts_users foreign key (author_id)
    references auth.users (id) on delete set null,
  add constraint prompts_vote_count_not_negative check (vote_count >= 0);

create index prompts_author_id_created_at_idx
  on public.prompts (author_id, created_at desc)
  where author_id is not null;

-- Hidden prompts disappear for everyone, the same as inactive ones.
drop policy "Active prompts are public" on public.prompts;
create policy "Visible prompts are public" on public.prompts
  for select to anon, authenticated using (is_active and hidden_at is null);

drop policy "Content of active prompts is public" on public.prompt_contents;
create policy "Content of visible prompts is public" on public.prompt_contents
  for select to anon, authenticated using (
    exists (
      select 1 from public.prompts
      where prompts.id = prompt_contents.prompt_id
        and prompts.is_active
        and prompts.hidden_at is null
    )
  );

create table public.prompt_votes (
  prompt_id integer not null,
  -- Defaults to the caller so the app never sends it; RLS still checks it.
  user_id uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (prompt_id, user_id),
  constraint fk_prompt_votes_prompts foreign key (prompt_id)
    references public.prompts (id) on delete cascade,
  constraint fk_prompt_votes_users foreign key (user_id)
    references auth.users (id) on delete cascade
);

create index prompt_votes_user_id_idx on public.prompt_votes (user_id);

create table public.prompt_reports (
  prompt_id integer not null,
  user_id uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (prompt_id, user_id),
  constraint fk_prompt_reports_prompts foreign key (prompt_id)
    references public.prompts (id) on delete cascade,
  constraint fk_prompt_reports_users foreign key (user_id)
    references auth.users (id) on delete cascade
);

create index prompt_reports_user_id_created_at_idx
  on public.prompt_reports (user_id, created_at desc);

-- Row-Level Security ----------------------------------------------------------

alter table public.collections enable row level security;
alter table public.collection_prompts enable row level security;
alter table public.prompt_votes enable row level security;
alter table public.prompt_reports enable row level security;

create policy "Collections are public" on public.collections
  for select to anon, authenticated using (true);

create policy "Collection memberships are public" on public.collection_prompts
  for select to anon, authenticated using (true);

-- Votes and reports are private to the user who cast them; the public sees only
-- `prompts.vote_count`.
create policy "Users can read their own votes" on public.prompt_votes
  for select to authenticated using ((select auth.uid()) = user_id);

-- A vote needs a prompt the caller can see (prompts' RLS applies inside the
-- check) and that someone else wrote.
create policy "Users can vote for other people's prompts" on public.prompt_votes
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.prompts
      where prompts.id = prompt_votes.prompt_id
        and prompts.author_id is distinct from (select auth.uid())
    )
  );

create policy "Users can take back their own votes" on public.prompt_votes
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users can read their own reports" on public.prompt_reports
  for select to authenticated using ((select auth.uid()) = user_id);

-- Only prompts outside `app` can be reported: three accounts mustn't be able to
-- hide our own prompts.
create policy "Users can report other people's community prompts" on public.prompt_reports
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.prompts
      where prompts.id = prompt_reports.prompt_id
        and prompts.author_id is distinct from (select auth.uid())
    )
    and not exists (
      select 1
      from public.collection_prompts
      join public.collections on collections.id = collection_prompts.collection_id
      where collection_prompts.prompt_id = prompt_reports.prompt_id
        and collections.slug = 'app'
    )
  );

-- Supabase grants every privilege on new public tables by default. Collections
-- are written only by the service role and `submit_community_prompt`; votes
-- and reports only ever take a prompt id from the caller.
revoke all on public.collections, public.collection_prompts from anon, authenticated;
grant select on public.collections, public.collection_prompts to anon, authenticated;

revoke all on public.prompt_votes, public.prompt_reports from anon, authenticated;
-- Visitors read the feed, which asks "did I vote / report this?". Postgres
-- checks the table privilege even then; with no policy for anon, they get no rows.
grant select on public.prompt_votes, public.prompt_reports to anon;
grant select, delete on public.prompt_votes to authenticated;
grant insert (prompt_id) on public.prompt_votes to authenticated;
grant select on public.prompt_reports to authenticated;
grant insert (prompt_id) on public.prompt_reports to authenticated;

-- Triggers --------------------------------------------------------------------

-- Keeps `prompts.vote_count` in step with the votes. SECURITY DEFINER because
-- users can't write to prompts.
create function public.count_prompt_vote()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.prompts set vote_count = vote_count + 1 where id = new.prompt_id;
    return new;
  end if;

  update public.prompts set vote_count = greatest(vote_count - 1, 0) where id = old.prompt_id;
  return old;
end;
$$;

revoke execute on function public.count_prompt_vote() from public, anon, authenticated;

create trigger prompt_votes_count
  after insert or delete on public.prompt_votes
  for each row execute function public.count_prompt_vote();

-- Reports are rate-limited so one account can't sweep the feed. Runs as the
-- caller, so the count only ever sees the caller's own reports.
create function public.enforce_prompt_report_limits()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.prompt_reports
    where user_id = new.user_id and created_at > now() - interval '1 day'
  ) >= 20 then
    raise exception 'Too many reports in the last day'
      using errcode = 'IN429';
  end if;

  return new;
end;
$$;

create trigger prompt_reports_enforce_limits
  before insert on public.prompt_reports
  for each row execute function public.enforce_prompt_report_limits();

-- The third report hides the prompt until it's reviewed. SECURITY DEFINER to
-- count everyone's reports and to write to prompts.
create function public.hide_reported_prompt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.prompt_reports where prompt_id = new.prompt_id) >= 3 then
    update public.prompts set hidden_at = now() where id = new.prompt_id and hidden_at is null;
  end if;

  return new;
end;
$$;

revoke execute on function public.hide_reported_prompt() from public, anon, authenticated;

create trigger prompt_reports_hide_prompt
  after insert on public.prompt_reports
  for each row execute function public.hide_reported_prompt();

-- Community writes --------------------------------------------------------------

-- Creates a community prompt. SECURITY DEFINER because the prompt tables are
-- read-only for users; everything it writes is decided here, not by the caller.
-- Errors: IN422 invalid input, IN409 the same prompt already exists in that
-- language, IN429 too many submissions.
create function public.submit_community_prompt(
  prompt_content text,
  prompt_language public.language,
  prompt_category_id integer,
  is_anonymous boolean default false
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  -- One line of text: runs of whitespace (newlines included) become one space.
  normalized_content text := btrim(regexp_replace(coalesce(prompt_content, ''), '\s+', ' ', 'g'));
  new_prompt_id integer;
begin
  if caller_id is null then
    raise exception 'Sign in to submit a prompt' using errcode = '42501';
  end if;

  if char_length(normalized_content) not between 10 and 500 then
    raise exception 'A prompt is 10 to 500 characters long' using errcode = 'IN422';
  end if;

  if prompt_language is null then
    raise exception 'Pick the language the prompt is written in' using errcode = 'IN422';
  end if;

  if not exists (select 1 from public.categories where id = prompt_category_id) then
    raise exception 'Pick a category from the list' using errcode = 'IN422';
  end if;

  -- One submission at a time per user, so the counts below can't be raced.
  perform pg_advisory_xact_lock(hashtext('submit_community_prompt'), hashtext(caller_id::text));

  if (
    select count(*) from public.prompts
    where author_id = caller_id and created_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception 'Too many prompts submitted in the last hour' using errcode = 'IN429';
  end if;

  if (
    select count(*) from public.prompts
    where author_id = caller_id and created_at > now() - interval '1 day'
  ) >= 30 then
    raise exception 'Too many prompts submitted today' using errcode = 'IN429';
  end if;

  -- Hidden and inactive prompts count too: resubmitting a removed prompt is
  -- exactly what this should stop.
  if exists (
    select 1 from public.prompt_contents
    where language = prompt_language and lower(content) = lower(normalized_content)
  ) then
    raise exception 'This prompt already exists' using errcode = 'IN409';
  end if;

  insert into public.prompts (category_id, author_id, is_anonymous, original_language)
  values (prompt_category_id, caller_id, coalesce(is_anonymous, false), prompt_language)
  returning id into new_prompt_id;

  insert into public.prompt_contents (prompt_id, language, content)
  values (new_prompt_id, prompt_language, normalized_content);

  insert into public.collection_prompts (collection_id, prompt_id)
  select id, new_prompt_id from public.collections where slug = 'community';

  return new_prompt_id;
end;
$$;

revoke execute on function public.submit_community_prompt(text, public.language, integer, boolean) from public, anon;
grant execute on function public.submit_community_prompt(text, public.language, integer, boolean) to authenticated;

-- Lets an author take back their own prompt while it's only in `community`.
-- Returns whether a prompt was deleted.
create function public.delete_community_prompt(target_prompt_id integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.prompts
  where prompts.id = target_prompt_id
    and prompts.author_id = auth.uid()
    and not exists (
      select 1
      from public.collection_prompts
      join public.collections on collections.id = collection_prompts.collection_id
      where collection_prompts.prompt_id = prompts.id
        and collections.slug <> 'community'
    );

  return found;
end;
$$;

revoke execute on function public.delete_community_prompt(integer) from public, anon;
grant execute on function public.delete_community_prompt(integer) to authenticated;

-- Query functions -------------------------------------------------------------

-- The display name to credit a prompt to, or null when it's anonymous (or the
-- author has none). SECURITY DEFINER because profiles are private; it only
-- ever returns the name of a visible prompt's credited author.
create function public.prompt_author_name(target_prompt_id integer)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select profiles.display_name
  from public.prompts
  join public.profiles on profiles.id = prompts.author_id
  where prompts.id = target_prompt_id
    and not prompts.is_anonymous
    and prompts.is_active
    and prompts.hidden_at is null;
$$;

revoke execute on function public.prompt_author_name(integer) from public;
grant execute on function public.prompt_author_name(integer) to anon, authenticated;

-- One page of a collection, newest first or by votes, in one language.
-- Prompts the caller reported are left out for them.
create function public.get_collection_prompts(
  collection_slug text,
  target_language public.language,
  sort_order text default 'newest',
  filter_category_id integer default null,
  page_offset integer default 0,
  page_size integer default 20
)
returns table (
  card jsonb,
  vote_count integer,
  has_voted boolean,
  is_mine boolean,
  is_anonymous boolean,
  author_name text,
  added_at timestamptz
)
language sql
stable
set search_path = ''
as $$
  select
    public.prompt_card(prompts.id, target_language),
    prompts.vote_count,
    exists (
      select 1 from public.prompt_votes
      where prompt_votes.prompt_id = prompts.id and prompt_votes.user_id = (select auth.uid())
    ),
    coalesce(prompts.author_id = (select auth.uid()), false),
    prompts.is_anonymous,
    public.prompt_author_name(prompts.id),
    collection_prompts.added_at
  from public.collection_prompts
  join public.collections on collections.id = collection_prompts.collection_id
  join public.prompts on prompts.id = collection_prompts.prompt_id
  where collections.slug = collection_slug
    and exists (
      select 1 from public.prompt_contents
      where prompt_contents.prompt_id = prompts.id and prompt_contents.language = target_language
    )
    and (filter_category_id is null or prompts.category_id = filter_category_id)
    and not exists (
      select 1 from public.prompt_reports
      where prompt_reports.prompt_id = prompts.id and prompt_reports.user_id = (select auth.uid())
    )
  order by
    case when sort_order = 'top' then prompts.vote_count else 0 end desc,
    collection_prompts.added_at desc,
    prompts.id desc
  offset greatest(page_offset, 0)
  -- Hard cap so a public caller can't pull the whole collection in one request.
  limit least(greatest(page_size, 1), 50);
$$;

-- The random deck now deals from one collection (ours unless told otherwise).
drop function public.get_random_prompts(public.language, integer, integer, integer[], integer);

create function public.get_random_prompts(
  target_language public.language,
  filter_category_id integer default null,
  filter_tag_id integer default null,
  exclude_ids integer[] default '{}',
  batch_size integer default 10,
  collection_slug text default 'app'
)
returns setof jsonb
language sql
volatile
set search_path = ''
as $$
  select public.prompt_card(prompts.id, target_language)
  from public.prompts
  where exists (
      select 1 from public.prompt_contents
      where prompt_contents.prompt_id = prompts.id and prompt_contents.language = target_language
    )
    and exists (
      select 1
      from public.collection_prompts
      join public.collections on collections.id = collection_prompts.collection_id
      where collection_prompts.prompt_id = prompts.id and collections.slug = collection_slug
    )
    and (filter_category_id is null or prompts.category_id = filter_category_id)
    and (filter_tag_id is null or exists (
      select 1 from public.prompt_tags
      where prompt_tags.prompt_id = prompts.id and prompt_tags.tag_id = filter_tag_id
    ))
    and not (prompts.id = any (exclude_ids))
  order by random()
  -- Hard cap so a public caller can't pull the whole table in one request.
  limit least(greatest(batch_size, 1), 50);
$$;

-- The prompt of the day only ever comes from our prompts. Same pick as before:
-- every existing prompt is in `app`, so the positions don't move.
create or replace function public.get_daily_prompt(
  target_language public.language,
  target_date date default current_date
)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with candidates as (
    select prompts.id, row_number() over (order by prompts.id) - 1 as position, count(*) over () as total
    from public.prompts
    join public.prompt_contents
      on prompt_contents.prompt_id = prompts.id and prompt_contents.language = target_language
    join public.collection_prompts on collection_prompts.prompt_id = prompts.id
    join public.collections
      on collections.id = collection_prompts.collection_id and collections.slug = 'app'
  ),
  chosen as (
    select coalesce(
      (
        select daily_prompts.prompt_id
        from public.daily_prompts
        join candidates on candidates.id = daily_prompts.prompt_id
        where daily_prompts.date = target_date
      ),
      (
        select candidates.id from candidates
        where candidates.position = (target_date - date '2000-01-01') % candidates.total
      )
    ) as prompt_id
  )
  select public.prompt_card(chosen.prompt_id, target_language)
  from chosen
  where chosen.prompt_id is not null;
$$;

-- Tags count the prompts of one collection.
drop function public.get_popular_tags(public.language, integer);

create function public.get_popular_tags(
  target_language public.language,
  result_limit integer default 20,
  collection_slug text default 'app'
)
returns table (id integer, name varchar, prompt_count bigint)
language sql
stable
set search_path = ''
as $$
  select tag_contents.tag_id, tag_contents.name, count(prompts.id) as prompt_count
  from public.tag_contents
  join public.prompt_tags on prompt_tags.tag_id = tag_contents.tag_id
  join public.prompts on prompts.id = prompt_tags.prompt_id
  join public.collection_prompts on collection_prompts.prompt_id = prompts.id
  join public.collections
    on collections.id = collection_prompts.collection_id and collections.slug = collection_slug
  where tag_contents.language = target_language
  group by tag_contents.tag_id, tag_contents.name
  order by prompt_count desc, tag_contents.name
  limit least(greatest(result_limit, 1), 50);
$$;

-- Translation ------------------------------------------------------------------

-- Visible prompts missing a language: what translation still has to do. Derived
-- rather than stored, so adding a language to `public.language` lists every
-- prompt again. For admin tooling (service role) only.
create view public.untranslated_prompts
with (security_invoker = true)
as
select
  prompts.id as prompt_id,
  prompts.original_language,
  array_agg(languages.language order by languages.language) as missing_languages
from public.prompts
cross join unnest(enum_range(null::public.language)) as languages (language)
where prompts.is_active
  and prompts.hidden_at is null
  and not exists (
    select 1 from public.prompt_contents
    where prompt_contents.prompt_id = prompts.id and prompt_contents.language = languages.language
  )
group by prompts.id, prompts.original_language;

revoke all on public.untranslated_prompts from anon, authenticated;
