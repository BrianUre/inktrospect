-- Prompts schema: language-agnostic prompts with per-language content,
-- categories, tags and a prompt of the day. Everything here is publicly
-- readable; writes go through the service role (dashboard, seed, admin tools).

create type public.language as enum ('en', 'es', 'fr');

-- Categories ------------------------------------------------------------------

create table public.categories (
  id integer generated always as identity primary key,
  slug varchar(50) not null,
  constraint categories_slug_unique unique (slug)
);

create table public.category_contents (
  category_id integer not null,
  language public.language not null,
  name varchar(50) not null,
  primary key (category_id, language),
  constraint fk_category_contents_categories foreign key (category_id)
    references public.categories (id) on delete cascade
);

-- Prompts ---------------------------------------------------------------------

create table public.prompts (
  id integer generated always as identity primary key,
  category_id integer not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint fk_prompts_categories foreign key (category_id)
    references public.categories (id)
);

create index prompts_category_id_idx on public.prompts (category_id);

create table public.prompt_contents (
  prompt_id integer not null,
  language public.language not null,
  content varchar(500) not null,
  primary key (prompt_id, language),
  constraint fk_prompt_contents_prompts foreign key (prompt_id)
    references public.prompts (id) on delete cascade
);

-- Tags ------------------------------------------------------------------------

create table public.tags (
  id integer generated always as identity primary key
);

create table public.tag_contents (
  tag_id integer not null,
  language public.language not null,
  name varchar(50) not null,
  primary key (tag_id, language),
  constraint tag_contents_language_name_unique unique (language, name),
  constraint fk_tag_contents_tags foreign key (tag_id)
    references public.tags (id) on delete cascade
);

-- @todo add a nullable user_id once Supabase Auth lands, so users can tag prompts themselves.
create table public.prompt_tags (
  prompt_id integer not null,
  tag_id integer not null,
  created_at timestamptz not null default now(),
  primary key (prompt_id, tag_id),
  constraint fk_prompt_tags_prompts foreign key (prompt_id)
    references public.prompts (id) on delete cascade,
  constraint fk_prompt_tags_tags foreign key (tag_id)
    references public.tags (id) on delete cascade
);

create index prompt_tags_tag_id_idx on public.prompt_tags (tag_id);

-- Prompt of the day -----------------------------------------------------------

create table public.daily_prompts (
  date date primary key,
  prompt_id integer not null,
  constraint fk_daily_prompts_prompts foreign key (prompt_id)
    references public.prompts (id) on delete cascade
);

-- Row-Level Security ----------------------------------------------------------
-- Read-only for everyone. No insert/update/delete policies exist, so only the
-- service role (which bypasses RLS) can write.

alter table public.categories enable row level security;
alter table public.category_contents enable row level security;
alter table public.prompts enable row level security;
alter table public.prompt_contents enable row level security;
alter table public.tags enable row level security;
alter table public.tag_contents enable row level security;
alter table public.prompt_tags enable row level security;
alter table public.daily_prompts enable row level security;

create policy "Categories are public" on public.categories
  for select to anon, authenticated using (true);

create policy "Category contents are public" on public.category_contents
  for select to anon, authenticated using (true);

create policy "Active prompts are public" on public.prompts
  for select to anon, authenticated using (is_active);

create policy "Content of active prompts is public" on public.prompt_contents
  for select to anon, authenticated using (
    exists (
      select 1 from public.prompts
      where prompts.id = prompt_contents.prompt_id and prompts.is_active
    )
  );

create policy "Tags are public" on public.tags
  for select to anon, authenticated using (true);

create policy "Tag contents are public" on public.tag_contents
  for select to anon, authenticated using (true);

create policy "Prompt tags are public" on public.prompt_tags
  for select to anon, authenticated using (true);

create policy "Daily prompts are public" on public.daily_prompts
  for select to anon, authenticated using (true);

-- Query functions -------------------------------------------------------------
-- SECURITY INVOKER (the default) keeps RLS in force for the caller.

-- Shapes one prompt for the client: content, category and tags in one language.
create function public.prompt_card(target_prompt_id integer, target_language public.language)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', prompts.id,
    'content', prompt_contents.content,
    'category', jsonb_build_object(
      'id', categories.id,
      'slug', categories.slug,
      'name', coalesce(category_contents.name, categories.slug)
    ),
    'tags', coalesce((
      select jsonb_agg(jsonb_build_object('id', tag_contents.tag_id, 'name', tag_contents.name) order by tag_contents.name)
      from public.prompt_tags
      join public.tag_contents
        on tag_contents.tag_id = prompt_tags.tag_id and tag_contents.language = target_language
      where prompt_tags.prompt_id = prompts.id
    ), '[]'::jsonb)
  )
  from public.prompts
  join public.prompt_contents
    on prompt_contents.prompt_id = prompts.id and prompt_contents.language = target_language
  join public.categories on categories.id = prompts.category_id
  left join public.category_contents
    on category_contents.category_id = categories.id and category_contents.language = target_language
  where prompts.id = target_prompt_id;
$$;

-- A random batch of prompts, optionally filtered by category and tag,
-- skipping prompts the client has already shown.
create function public.get_random_prompts(
  target_language public.language,
  filter_category_id integer default null,
  filter_tag_id integer default null,
  exclude_ids integer[] default '{}',
  batch_size integer default 10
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

-- The prompt of the day: an explicit pick from daily_prompts, otherwise a
-- deterministic choice derived from the date so every visitor sees the same one.
create function public.get_daily_prompt(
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

-- Tags ordered by how many prompts use them, for the filter menu.
create function public.get_popular_tags(
  target_language public.language,
  result_limit integer default 20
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
  where tag_contents.language = target_language
  group by tag_contents.tag_id, tag_contents.name
  order by prompt_count desc, tag_contents.name
  limit least(greatest(result_limit, 1), 50);
$$;

-- Categories with their display name in one language.
create function public.get_categories(target_language public.language)
returns table (id integer, slug varchar, name varchar)
language sql
stable
set search_path = ''
as $$
  select categories.id, categories.slug, coalesce(category_contents.name, categories.slug)
  from public.categories
  left join public.category_contents
    on category_contents.category_id = categories.id and category_contents.language = target_language
  order by categories.id;
$$;
