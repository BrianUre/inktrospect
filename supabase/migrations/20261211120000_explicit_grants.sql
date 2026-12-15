-- Explicit access grants.
--
-- Supabase used to give `anon`, `authenticated` and `service_role` every
-- privilege on new public tables. New projects no longer do, so a table without
-- a grant answers "permission denied" (42501) before RLS is even consulted.
-- A new table now needs its grants in the migration that creates it:
-- https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
--
-- Tables created since `profiles` already spell out what visitors and users may
-- do. This adds what still relied on the old default: the prompt content
-- tables, the functions that read them, and the service role.

-- Prompt content --------------------------------------------------------------
-- Read-only for visitors and users. Revoking first drops the write privileges
-- the old default left on existing databases.

revoke all on
  public.categories,
  public.category_contents,
  public.prompts,
  public.prompt_contents,
  public.tags,
  public.tag_contents,
  public.prompt_tags,
  public.daily_prompts
from anon, authenticated;

grant select on
  public.categories,
  public.category_contents,
  public.prompts,
  public.prompt_contents,
  public.tags,
  public.tag_contents,
  public.prompt_tags,
  public.daily_prompts
to anon, authenticated;

-- `prompt_card` is listed because the others call it as the caller.
grant execute on function
  public.prompt_card(integer, public.language),
  public.get_collection_prompts(text, public.language, integer, integer, integer[], integer),
  public.get_daily_prompt(public.language, date),
  public.get_popular_tags(public.language, integer, text),
  public.get_categories(public.language)
to anon, authenticated;

-- Service role ----------------------------------------------------------------
-- Admin tooling. It bypasses RLS but still needs the table privileges.

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
