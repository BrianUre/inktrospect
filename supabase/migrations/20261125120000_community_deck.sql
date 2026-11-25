-- Community prompts are dealt like app prompts: one shuffled deck per collection.
--
-- `get_collection_prompts` becomes the one dealer. It deals a random batch from any collection
-- and returns, next to the card, what the reader can do with each prompt (votes, authorship).
-- The app deck ignores those columns; the community deck shows them. The newest/top list and
-- `get_random_prompts` go away: there is only one way to read a collection now.

drop function public.get_collection_prompts(text, public.language, text, integer, integer, integer);
drop function public.get_random_prompts(public.language, integer, integer, integer[], integer, text);

-- A random batch of one collection in one language, skipping `exclude_ids` (the prompts already
-- dealt this round) and the prompts the caller reported.
create function public.get_collection_prompts(
  collection_slug text,
  target_language public.language,
  filter_category_id integer default null,
  filter_tag_id integer default null,
  exclude_ids integer[] default '{}',
  batch_size integer default 10
)
returns table (
  card jsonb,
  vote_count integer,
  has_voted boolean,
  is_mine boolean,
  is_anonymous boolean,
  author_name text
)
language sql
volatile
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
    public.prompt_author_name(prompts.id)
  from public.collection_prompts
  join public.collections on collections.id = collection_prompts.collection_id
  join public.prompts on prompts.id = collection_prompts.prompt_id
  where collections.slug = collection_slug
    and exists (
      select 1 from public.prompt_contents
      where prompt_contents.prompt_id = prompts.id and prompt_contents.language = target_language
    )
    and (filter_category_id is null or prompts.category_id = filter_category_id)
    and (filter_tag_id is null or exists (
      select 1 from public.prompt_tags
      where prompt_tags.prompt_id = prompts.id and prompt_tags.tag_id = filter_tag_id
    ))
    and not (prompts.id = any (exclude_ids))
    and not exists (
      select 1 from public.prompt_reports
      where prompt_reports.prompt_id = prompts.id and prompt_reports.user_id = (select auth.uid())
    )
  order by random()
  -- Hard cap so a public caller can't pull the whole collection in one request.
  limit least(greatest(batch_size, 1), 50);
$$;
