"use client";

import { ArrowBigUp } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils/cn";

import type { CommunityPromptInterface } from "../types/prompt";
import type { CommunityCopyInterface } from "../utils/community-copy";

interface CommunityVoteButtonProps {
  prompt: CommunityPromptInterface;
  isSignedIn: boolean;
  isPending: boolean;
  signInHref: string;
  copy: CommunityCopyInterface;
  onVote: (hasVoted: boolean) => void;
}

/** The upvote count, and the way to change the reader's own vote where they can. */
function CommunityVoteButton({
  prompt,
  isSignedIn,
  isPending,
  signInHref,
  copy,
  onVote,
}: CommunityVoteButtonProps): ReactElement {
  const countLabel = copy.upvoteCount(prompt.voteCount);
  const content = (
    <>
      <ArrowBigUp
        className={cn("size-5", prompt.hasVoted && "fill-current")}
        aria-hidden
      />
      <span className="tabular-nums" data-testid="community-vote-count">
        {prompt.voteCount}
      </span>
    </>
  );

  // People can't upvote their own prompt, so they only see how it's doing.
  if (prompt.isMine) {
    return (
      <span
        className="inline-flex h-8 items-center gap-1 px-3 text-sm font-medium text-slate-500"
        aria-label={`${countLabel}. ${copy.cannotUpvoteOwn}`}
        title={copy.cannotUpvoteOwn}
        data-testid="community-vote"
      >
        {content}
      </span>
    );
  }

  if (!isSignedIn) {
    return (
      <Link
        href={signInHref}
        className={buttonVariants({ variant: "outline", size: "sm" })}
        aria-label={`${copy.signInToUpvote} (${countLabel})`}
        title={copy.signInToUpvote}
        data-testid="community-vote"
      >
        {content}
      </Link>
    );
  }

  const actionLabel = prompt.hasVoted ? copy.removeUpvote : copy.upvote;

  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={prompt.hasVoted}
      aria-label={`${actionLabel} (${countLabel})`}
      title={actionLabel}
      disabled={isPending}
      onClick={() => onVote(!prompt.hasVoted)}
      className={cn(
        prompt.hasVoted &&
          "border-slate-900 bg-slate-900 text-white hover:bg-slate-800",
      )}
      data-testid="community-vote"
    >
      {content}
    </Button>
  );
}

export { CommunityVoteButton };
