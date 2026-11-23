import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import {
  AccountMenuSection,
  AccountMenuSectionSkeleton,
} from "@/features/account/components/account-menu-section";
import { UserMenu } from "@/features/account/components/user-menu";
import { UserMenuSkeleton } from "@/features/account/components/user-menu-skeleton";
import { getDailyPrompt } from "@/features/prompts/api/get-daily-prompt";
import { getPromptFilterOptions } from "@/features/prompts/api/get-prompt-filter-options";
import { getRandomPrompts } from "@/features/prompts/api/get-random-prompts";
import { LanguageMenuSection } from "@/features/prompts/components/language-menu-section";
import { LanguageSwitcher } from "@/features/prompts/components/language-switcher";
import { PromptDeck } from "@/features/prompts/components/prompt-deck";
import type { PromptInterface } from "@/features/prompts/types/prompt";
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

export default async function PromptsPage({
  searchParams,
}: PageProps<"/prompts">): Promise<ReactElement> {
  const filters = parsePromptFilters(await searchParams);
  const supabase = await createClient();
  // The prompt of the day only leads an unfiltered deck; a filtered deck should match its filters.
  const shouldShowDailyPrompt = !hasActiveFilters(filters);

  const [randomPrompts, dailyPrompt, filterOptions] = await Promise.all([
    getRandomPrompts(supabase, { filters }),
    shouldShowDailyPrompt ? getDailyPrompt(supabase, filters.language) : null,
    getPromptFilterOptions(supabase, filters.language),
  ]);

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!randomPrompts.ok) {
    throw new Error(randomPrompts.error.userMessage);
  }

  if (!filterOptions.ok) {
    throw new Error(filterOptions.error.userMessage);
  }

  const leadingPrompt = dailyPrompt?.ok ? dailyPrompt.value : null;
  const leadingPrompts: PromptInterface[] =
    leadingPrompt === null ? [] : [leadingPrompt];
  const initialPrompts = mergePrompts(leadingPrompts, randomPrompts.value);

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
      <main className="flex flex-1 flex-col">
        <PromptDeck
          key={filtersKey(filters)}
          initialPrompts={initialPrompts}
          dailyPromptId={leadingPrompt?.id ?? null}
          isFirstRoundComplete={randomPrompts.value.length < BATCH_SIZE}
          filters={filters}
          filterOptions={filterOptions.value}
        />
      </main>
    </>
  );
}
