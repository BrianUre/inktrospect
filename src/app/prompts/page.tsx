import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { getAccount } from "@/features/account/api/get-account";
import {
  AccountMenuSection,
  AccountMenuSectionSkeleton,
} from "@/features/account/components/account-menu-section";
import { UserMenu } from "@/features/account/components/user-menu";
import { UserMenuSkeleton } from "@/features/account/components/user-menu-skeleton";
import type { PromptFilterOptionsInterface } from "@/features/prompts/api/get-prompt-filter-options";
import { getCommunityPrompts } from "@/features/prompts/api/get-community-prompts";
import { getDailyPrompt } from "@/features/prompts/api/get-daily-prompt";
import { getPromptFilterOptions } from "@/features/prompts/api/get-prompt-filter-options";
import { getRandomPrompts } from "@/features/prompts/api/get-random-prompts";
import { CollectionSwitch } from "@/features/prompts/components/collection-switch";
import { CommunityPromptDeck } from "@/features/prompts/components/community-prompt-deck";
import { LanguageMenuSection } from "@/features/prompts/components/language-menu-section";
import { LanguageSwitcher } from "@/features/prompts/components/language-switcher";
import { PromptDeck } from "@/features/prompts/components/prompt-deck";
import type {
  PromptFiltersInterface,
  PromptInterface,
} from "@/features/prompts/types/prompt";
import { BATCH_SIZE, mergePrompts } from "@/features/prompts/utils/prompt-deck";
import {
  filtersKey,
  hasActiveFilters,
  parsePromptFilters,
} from "@/features/prompts/utils/prompt-filters";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Prompts — Inktrospect",
};

type ServerClient = Awaited<ReturnType<typeof createClient>>;

interface CollectionViewProps {
  supabase: ServerClient;
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
}

/** Our prompts: an endless shuffled deck, led by the prompt of the day. */
async function AppPromptDeck({
  supabase,
  filters,
  filterOptions,
}: CollectionViewProps): Promise<ReactElement> {
  // The prompt of the day only leads an unfiltered deck; a filtered deck should match its filters.
  const shouldShowDailyPrompt = !hasActiveFilters(filters);

  const [randomPrompts, dailyPrompt] = await Promise.all([
    getRandomPrompts(supabase, { filters }),
    shouldShowDailyPrompt ? getDailyPrompt(supabase, filters.language) : null,
  ]);

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!randomPrompts.ok) {
    throw new Error(randomPrompts.error.userMessage);
  }

  const leadingPrompt = dailyPrompt?.ok ? dailyPrompt.value : null;
  const leadingPrompts: PromptInterface[] =
    leadingPrompt === null ? [] : [leadingPrompt];
  const initialPrompts = mergePrompts(leadingPrompts, randomPrompts.value);

  return (
    <PromptDeck
      key={filtersKey(filters)}
      initialPrompts={initialPrompts}
      dailyPromptId={leadingPrompt?.id ?? null}
      isFirstRoundComplete={randomPrompts.value.length < BATCH_SIZE}
      filters={filters}
      filterOptions={filterOptions}
    />
  );
}

/** The community's prompts: the same deck, with votes, authors and a way in to share one. */
async function CommunityPrompts({
  supabase,
  filters,
  filterOptions,
}: CollectionViewProps): Promise<ReactElement> {
  const [prompts, account] = await Promise.all([
    getCommunityPrompts(supabase, { filters }),
    getAccount(supabase),
  ]);

  if (!prompts.ok) {
    throw new Error(prompts.error.userMessage);
  }

  if (!account.ok) {
    throw new Error(account.error.userMessage);
  }

  // Sign-in brings the visitor back to the community deck they were reading.
  const signInHref = `/sign-in?${new URLSearchParams({
    next: `/prompts?${new URLSearchParams({ collection: "community", lang: filters.language }).toString()}`,
  }).toString()}`;

  return (
    <CommunityPromptDeck
      key={filtersKey(filters)}
      initialPrompts={prompts.value}
      isFirstRoundComplete={prompts.value.length < BATCH_SIZE}
      filters={filters}
      filterOptions={filterOptions}
      viewer={
        account.value === null
          ? null
          : { displayName: account.value.displayName }
      }
      signInHref={signInHref}
    />
  );
}

export default async function PromptsPage({
  searchParams,
}: PageProps<"/prompts">): Promise<ReactElement> {
  const filters = parsePromptFilters(await searchParams);
  const supabase = await createClient();
  const filterOptions = await getPromptFilterOptions(supabase, filters);

  if (!filterOptions.ok) {
    throw new Error(filterOptions.error.userMessage);
  }

  const CollectionView =
    filters.collection === "community" ? CommunityPrompts : AppPromptDeck;

  return (
    <>
      <SiteHeader
        menu={
          <>
            <LanguageMenuSection />
            <Suspense fallback={<AccountMenuSectionSkeleton />}>
              <AccountMenuSection />
            </Suspense>
          </>
        }
      >
        <LanguageSwitcher />
        <Suspense fallback={<UserMenuSkeleton />}>
          <UserMenu />
        </Suspense>
      </SiteHeader>
      <main className="relative isolate flex flex-1 flex-col">
        <div className="flex justify-center px-4 pt-2 pb-4">
          <CollectionSwitch />
        </div>
        <CollectionView
          supabase={supabase}
          filters={filters}
          filterOptions={filterOptions.value}
        />
      </main>
    </>
  );
}
