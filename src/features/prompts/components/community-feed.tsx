"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogIn, Plus } from "lucide-react";
import Link from "next/link";
import { type ReactElement, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { listItem, panelReveal } from "@/lib/animations/variants";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import { useCommunityFeed } from "../hooks/use-community-feed";
import type {
  CommunityPromptInterface,
  CommunityViewerInterface,
  Language,
  PromptFiltersInterface,
} from "../types/prompt";
import { getCommunityCopy } from "../utils/community-copy";
import { LANGUAGE_LABELS } from "../utils/language";
import { CommunityPromptItem } from "./community-prompt-item";
import { CommunityShareForm } from "./community-share-form";
import { CommunitySortSwitch } from "./community-sort-switch";
import { PromptFilterMenu } from "./prompt-filter-menu";

interface CommunityFeedProps {
  initialPrompts: CommunityPromptInterface[];
  filters: PromptFiltersInterface;
  filterOptions: PromptFilterOptionsInterface;
  /** Null for a visitor, who can read and answer prompts but not vote or share. */
  viewer: CommunityViewerInterface | null;
  signInHref: string;
}

/** Prompts shared by users: newest or top first, with a way to share one. */
function CommunityFeed({
  initialPrompts,
  filters,
  filterOptions,
  viewer,
  signInHref,
}: CommunityFeedProps): ReactElement {
  const feed = useCommunityFeed({ initialPrompts, filters });
  const shouldReduceMotion = useReducedMotion();
  const [isSharing, setIsSharing] = useState(false);
  const copy = getCommunityCopy(filters.language);
  const isSignedIn = viewer !== null;
  const selectedCategory =
    filterOptions.categories.find(
      (category) => category.id === filters.categoryId,
    ) ?? null;

  async function handleShared(language: Language): Promise<void> {
    setIsSharing(false);

    // A prompt written in another language only lists in that language.
    if (language !== filters.language) {
      toast.success(copy.sharedInOtherLanguage(LANGUAGE_LABELS[language]));
      return;
    }

    toast.success(copy.shared);
    await feed.reload();
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-4 pb-12">
      <PromptFilterMenu
        options={filterOptions}
        currentCategorySlug={selectedCategory?.slug ?? null}
      />

      <p className="text-center text-slate-600">{copy.intro}</p>

      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <CommunitySortSwitch />
        {isSignedIn ? (
          <Button
            variant="primary"
            onClick={() => setIsSharing(true)}
            disabled={isSharing}
            data-testid="community-share-open"
          >
            <Plus className="size-4" aria-hidden />
            {copy.sharePrompt}
          </Button>
        ) : (
          <Link
            href={signInHref}
            className={buttonVariants({ variant: "primary" })}
            data-testid="community-sign-in"
          >
            <LogIn className="size-4" aria-hidden />
            {copy.signInToShare}
          </Link>
        )}
      </div>

      <AnimatePresence initial={false}>
        {isSharing && viewer !== null ? (
          <motion.div
            key="share-form"
            variants={shouldReduceMotion ? undefined : panelReveal}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full"
          >
            <CommunityShareForm
              language={filters.language}
              categories={filterOptions.categories}
              defaultCategoryId={filters.categoryId}
              viewer={viewer}
              copy={copy}
              onShared={handleShared}
              onCancel={() => setIsSharing(false)}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {feed.prompts.length === 0 ? (
        <div
          className="flex flex-col items-center gap-2 py-12 text-center"
          data-testid="community-empty"
        >
          <p className="font-display text-2xl text-slate-700">
            {selectedCategory === null ? copy.empty : copy.emptyInCategory}
          </p>
          <p className="text-slate-500">{copy.emptyHint}</p>
        </div>
      ) : (
        <ul className="flex w-full flex-col gap-4" data-testid="community-list">
          {/* `initial={false}`: rows only animate when they change, never on first paint. */}
          <AnimatePresence initial={false} mode="popLayout">
            {feed.prompts.map((prompt) => (
              <motion.li
                key={prompt.id}
                layout={shouldReduceMotion ? false : "position"}
                variants={shouldReduceMotion ? undefined : listItem}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <CommunityPromptItem
                  prompt={prompt}
                  language={filters.language}
                  isSignedIn={isSignedIn}
                  isVotePending={feed.pendingVoteIds.has(prompt.id)}
                  signInHref={signInHref}
                  copy={copy}
                  onVote={(hasVoted) => feed.vote(prompt.id, hasVoted)}
                  onReport={() => feed.report(prompt.id)}
                  onDelete={() => feed.remove(prompt.id)}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {feed.hasMore ? (
        <Button
          variant="outline"
          isLoading={feed.isLoadingMore}
          onClick={feed.loadMore}
          data-testid="community-load-more"
        >
          {copy.loadMore}
        </Button>
      ) : null}
    </div>
  );
}

export { CommunityFeed };
