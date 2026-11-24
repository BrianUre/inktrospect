"use client";

import { useState } from "react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";

import { deleteCommunityPrompt } from "../actions/delete-community-prompt";
import { reportPrompt } from "../actions/report-prompt";
import { setPromptVote } from "../actions/set-prompt-vote";
import { getCommunityPrompts } from "../api/get-community-prompts";
import type {
  CommunityActionFailureInterface,
  CommunityPromptInterface,
  PromptFiltersInterface,
} from "../types/prompt";
import { getCommunityCopy } from "../utils/community-copy";
import {
  appendPage,
  hasMorePages,
  removePrompt,
  setVote,
} from "../utils/community-feed";
import { getUiCopy } from "../utils/ui-copy";

interface UseCommunityFeedOptions {
  initialPrompts: CommunityPromptInterface[];
  filters: PromptFiltersInterface;
}

interface UseCommunityFeedInterface {
  prompts: CommunityPromptInterface[];
  hasMore: boolean;
  isLoadingMore: boolean;
  pendingVoteIds: ReadonlySet<number>;
  loadMore: () => Promise<void>;
  reload: () => Promise<void>;
  vote: (promptId: number, hasVoted: boolean) => Promise<void>;
  report: (promptId: number) => Promise<void>;
  remove: (promptId: number) => Promise<void>;
}

/**
 * The community list as the reader sees it. The server renders the first page;
 * later pages, votes, reports and deletions are applied here without a reload,
 * so the list doesn't jump around under the reader.
 */
function useCommunityFeed({
  initialPrompts,
  filters,
}: UseCommunityFeedOptions): UseCommunityFeedInterface {
  const [supabase] = useState(createClient);
  const [prompts, setPrompts] = useState(initialPrompts);
  const [hasMore, setHasMore] = useState(() => hasMorePages(initialPrompts));
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [pendingVoteIds, setPendingVoteIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const copy = getCommunityCopy(filters.language);
  const { loadFailed } = getUiCopy(filters.language);

  function showFailure({ code }: CommunityActionFailureInterface): void {
    toast.error(copy.actionErrors[code]);
  }

  async function loadMore(): Promise<void> {
    setIsLoadingMore(true);
    // Reported and deleted prompts leave the server's list too, so the count of
    // prompts shown is where the next page starts.
    const page = await getCommunityPrompts(supabase, {
      filters,
      offset: prompts.length,
    });
    setIsLoadingMore(false);

    if (!page.ok) {
      toast.error(loadFailed);
      return;
    }

    setPrompts((current) => appendPage(current, page.value));
    setHasMore(hasMorePages(page.value));
  }

  async function reload(): Promise<void> {
    const page = await getCommunityPrompts(supabase, { filters });

    if (!page.ok) {
      toast.error(loadFailed);
      return;
    }

    setPrompts(page.value);
    setHasMore(hasMorePages(page.value));
  }

  async function vote(promptId: number, hasVoted: boolean): Promise<void> {
    setPendingVoteIds((current) => new Set(current).add(promptId));
    setPrompts((current) => setVote(current, { promptId, hasVoted }));

    const result = await setPromptVote({ promptId, hasVoted });

    setPendingVoteIds((current) => {
      const next = new Set(current);
      next.delete(promptId);
      return next;
    });

    if (result.ok) {
      return;
    }

    showFailure(result.error);

    if (result.error.code === "PROMPT_UNAVAILABLE") {
      setPrompts((current) => removePrompt(current, promptId));
      return;
    }

    setPrompts((current) =>
      setVote(current, { promptId, hasVoted: !hasVoted }),
    );
  }

  async function report(promptId: number): Promise<void> {
    const result = await reportPrompt({ promptId });

    if (!result.ok && result.error.code !== "PROMPT_UNAVAILABLE") {
      showFailure(result.error);
      return;
    }

    // A prompt hidden meanwhile is gone either way.
    setPrompts((current) => removePrompt(current, promptId));
    toast.success(copy.reported);
  }

  async function remove(promptId: number): Promise<void> {
    const result = await deleteCommunityPrompt({ promptId });

    if (!result.ok) {
      showFailure(result.error);
      return;
    }

    setPrompts((current) => removePrompt(current, promptId));
    toast.success(copy.deleted);
  }

  return {
    prompts,
    hasMore,
    isLoadingMore,
    pendingVoteIds,
    loadMore,
    reload,
    vote,
    report,
    remove,
  };
}

export { useCommunityFeed };
