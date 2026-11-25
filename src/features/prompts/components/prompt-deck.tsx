"use client";

import { Sparkles } from "lucide-react";
import { type ReactElement, useCallback, useState } from "react";

import { createClient } from "@/lib/supabase/client";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import { getRandomPrompts } from "../api/get-random-prompts";
import { usePromptDeck } from "../hooks/use-prompt-deck";
import type { PromptFiltersInterface, PromptInterface } from "../types/prompt";
import { getUiCopy } from "../utils/ui-copy";
import { PromptBadge, PromptCard } from "./prompt-card";
import { PromptCarousel } from "./prompt-carousel";

interface PromptDeckProps {
  initialPrompts: PromptInterface[];
  dailyPromptId: number | null;
  /** True when the first batch already held every prompt matching the filters. */
  isFirstRoundComplete: boolean;
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
}

/** Our prompts: an endless shuffled deck, led by the prompt of the day. */
function PromptDeck({
  initialPrompts,
  dailyPromptId,
  isFirstRoundComplete,
  filters,
  filterOptions,
}: PromptDeckProps): ReactElement {
  const [supabase] = useState(createClient);
  const copy = getUiCopy(filters.language);

  const loadBatch = useCallback(
    (excludeIds: number[]) =>
      getRandomPrompts(supabase, { filters, excludeIds }),
    [supabase, filters],
  );
  const deck = usePromptDeck({
    initialPrompts,
    isFirstRoundComplete,
    loadBatch,
    loadFailedMessage: copy.loadFailed,
  });

  return (
    <PromptCarousel
      filters={filters}
      filterOptions={filterOptions}
      currentPrompt={deck.currentPrompt}
      index={deck.index}
      isFirst={deck.isFirst}
      isLast={deck.isLast}
      slide={deck.slide}
      onStep={deck.goTo}
      emptyTitle={copy.noPrompts}
      emptyHint={copy.noPromptsHint}
    >
      {deck.currentPrompt === null ? null : (
        <PromptCard
          prompt={deck.currentPrompt}
          badge={
            deck.currentPrompt.id === dailyPromptId ? (
              <PromptBadge icon={Sparkles}>{copy.promptOfTheDay}</PromptBadge>
            ) : null
          }
        />
      )}
    </PromptCarousel>
  );
}

export { PromptDeck };
