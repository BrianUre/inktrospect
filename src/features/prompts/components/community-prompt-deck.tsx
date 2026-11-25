"use client";

import { LogIn, Plus } from "lucide-react";
import Link from "next/link";
import { type ReactElement, useCallback, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { createClient } from "@/lib/supabase/client";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import { getCommunityPrompts } from "../api/get-community-prompts";
import { useCommunityActions } from "../hooks/use-community-actions";
import { usePromptDeck } from "../hooks/use-prompt-deck";
import type {
  CommunityPromptInputInterface,
  CommunityPromptInterface,
  CommunityViewerInterface,
  PromptFiltersInterface,
} from "../types/prompt";
import { getCommunityCopy } from "../utils/community-copy";
import { buildSharedPrompt } from "../utils/community-prompt";
import { LANGUAGE_LABELS } from "../utils/language";
import { getUiCopy } from "../utils/ui-copy";
import { CommunityPromptCard } from "./community-prompt-card";
import { CommunityShareForm } from "./community-share-form";
import { PromptCarousel } from "./prompt-carousel";

interface CommunityPromptDeckProps {
  initialPrompts: CommunityPromptInterface[];
  /** True when the first batch already held every prompt matching the filters. */
  isFirstRoundComplete: boolean;
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
  /** Null for a visitor, who can read and answer prompts but not vote or share. */
  viewer: CommunityViewerInterface | null;
  signInHref: string;
}

/** The community's prompts, dealt like ours, with the author, the upvotes and a way to share one. */
function CommunityPromptDeck({
  initialPrompts,
  isFirstRoundComplete,
  filters,
  filterOptions,
  viewer,
  signInHref,
}: CommunityPromptDeckProps): ReactElement {
  const [supabase] = useState(createClient);
  const [isSharing, setIsSharing] = useState(false);
  const copy = getCommunityCopy(filters.language);
  const uiCopy = getUiCopy(filters.language);
  const isSignedIn = viewer !== null;

  const loadBatch = useCallback(
    (excludeIds: number[]) =>
      getCommunityPrompts(supabase, { filters, excludeIds }),
    [supabase, filters],
  );
  const deck = usePromptDeck({
    initialPrompts,
    isFirstRoundComplete,
    loadBatch,
    loadFailedMessage: uiCopy.loadFailed,
  });
  const actions = useCommunityActions({
    language: filters.language,
    update: deck.update,
    remove: deck.remove,
  });

  function handleShared({
    id,
    input,
  }: {
    id: number;
    input: CommunityPromptInputInterface;
  }): void {
    setIsSharing(false);

    // A prompt written in another language only deals in that language.
    if (input.language !== filters.language) {
      toast.success(
        copy.sharedInOtherLanguage(LANGUAGE_LABELS[input.language]),
      );
      return;
    }

    toast.success(copy.shared);

    const category = filterOptions.categories.find(
      ({ id: categoryId }) => categoryId === input.categoryId,
    );
    const matchesFilters =
      filters.categoryId === null || filters.categoryId === input.categoryId;

    if (viewer === null || category === undefined || !matchesFilters) {
      return;
    }

    deck.dealNext(buildSharedPrompt({ id, input, category, viewer }));
  }

  const currentPrompt = deck.currentPrompt;

  const footer = isSignedIn ? (
    <Button
      variant="outline"
      onClick={() => setIsSharing(true)}
      data-testid="community-share-open"
    >
      <Plus className="size-4" aria-hidden />
      {copy.sharePrompt}
    </Button>
  ) : (
    <Link
      href={signInHref}
      className={buttonVariants({ variant: "outline" })}
      data-testid="community-sign-in"
    >
      <LogIn className="size-4" aria-hidden />
      {copy.signInToShare}
    </Link>
  );

  return (
    <>
      <PromptCarousel
        filters={filters}
        filterOptions={filterOptions}
        currentPrompt={currentPrompt}
        index={deck.index}
        isFirst={deck.isFirst}
        isLast={deck.isLast}
        slide={deck.slide}
        onStep={deck.goTo}
        emptyTitle={
          filters.categoryId === null ? copy.empty : copy.emptyInCategory
        }
        emptyHint={copy.emptyHint}
        footer={footer}
      >
        {currentPrompt === null ? null : (
          <CommunityPromptCard
            prompt={currentPrompt}
            isSignedIn={isSignedIn}
            isVotePending={actions.pendingVoteIds.has(currentPrompt.id)}
            signInHref={signInHref}
            copy={copy}
            onVote={(hasVoted) => actions.vote(currentPrompt.id, hasVoted)}
            onReport={() => actions.report(currentPrompt.id)}
            onDelete={() => actions.deletePrompt(currentPrompt.id)}
          />
        )}
      </PromptCarousel>

      {viewer === null ? null : (
        <Sheet open={isSharing} onOpenChange={setIsSharing}>
          <SheetContent
            side="right"
            className="w-full gap-6 overflow-y-auto p-6 data-[side=right]:sm:max-w-md"
            data-testid="community-share-sheet"
          >
            <div className="flex flex-col gap-1 pr-8">
              <SheetTitle className="font-display text-2xl text-slate-900">
                {copy.sharePrompt}
              </SheetTitle>
              <SheetDescription>{copy.shareHint}</SheetDescription>
            </div>
            <CommunityShareForm
              language={filters.language}
              categories={filterOptions.categories}
              defaultCategoryId={filters.categoryId}
              viewer={viewer}
              copy={copy}
              onShared={handleShared}
              onCancel={() => setIsSharing(false)}
            />
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

export { CommunityPromptDeck };
