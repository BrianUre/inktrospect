"use client";

import { useState } from "react";
import { toast } from "sonner";

import { deleteCommunityPrompt } from "../actions/delete-community-prompt";
import { reportPrompt } from "../actions/report-prompt";
import { setPromptVote } from "../actions/set-prompt-vote";
import type {
  CommunityActionFailureInterface,
  CommunityPromptInterface,
  Language,
} from "../types/prompt";
import { getCommunityCopy } from "../utils/community-copy";
import { withVote } from "../utils/community-prompt";

interface UseCommunityActionsOptions {
  language: Language;
  /** Changes a prompt wherever the deck holds it. */
  update: (
    promptId: number,
    change: (prompt: CommunityPromptInterface) => CommunityPromptInterface,
  ) => void;
  /** Pulls a prompt from the deck. */
  remove: (promptId: number) => void;
}

interface UseCommunityActionsInterface {
  pendingVoteIds: ReadonlySet<number>;
  vote: (promptId: number, hasVoted: boolean) => Promise<void>;
  report: (promptId: number) => Promise<void>;
  deletePrompt: (promptId: number) => Promise<void>;
}

/**
 * What a reader can do to a community prompt in the deck. Votes show at once and are taken
 * back if the server refuses; reports and deletions pull the prompt from the deck.
 */
function useCommunityActions({
  language,
  update,
  remove,
}: UseCommunityActionsOptions): UseCommunityActionsInterface {
  const [pendingVoteIds, setPendingVoteIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const copy = getCommunityCopy(language);

  function showFailure({ code }: CommunityActionFailureInterface): void {
    toast.error(copy.actionErrors[code]);
  }

  async function vote(promptId: number, hasVoted: boolean): Promise<void> {
    setPendingVoteIds((current) => new Set(current).add(promptId));
    update(promptId, (prompt) => withVote(prompt, hasVoted));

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
      remove(promptId);
      return;
    }

    update(promptId, (prompt) => withVote(prompt, !hasVoted));
  }

  async function report(promptId: number): Promise<void> {
    const result = await reportPrompt({ promptId });

    if (!result.ok && result.error.code !== "PROMPT_UNAVAILABLE") {
      showFailure(result.error);
      return;
    }

    // A prompt hidden meanwhile is gone either way.
    remove(promptId);
    toast.success(copy.reported);
  }

  async function deletePrompt(promptId: number): Promise<void> {
    const result = await deleteCommunityPrompt({ promptId });

    if (!result.ok) {
      showFailure(result.error);
      return;
    }

    remove(promptId);
    toast.success(copy.deleted);
  }

  return { pendingVoteIds, vote, report, deletePrompt };
}

export { useCommunityActions };
