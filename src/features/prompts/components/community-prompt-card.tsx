"use client";

import { Flag, Trash2, Users } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";

import type { CommunityPromptInterface } from "../types/prompt";
import type { CommunityCopyInterface } from "../utils/community-copy";
import { CommunityConfirmDialog } from "./community-confirm-dialog";
import { CommunityVoteButton } from "./community-vote-button";
import { PromptBadge, PromptCard } from "./prompt-card";

interface CommunityPromptCardProps {
  prompt: CommunityPromptInterface;
  isSignedIn: boolean;
  isVotePending: boolean;
  signInHref: string;
  copy: CommunityCopyInterface;
  onVote: (hasVoted: boolean) => void;
  onReport: () => void;
  onDelete: () => void;
}

function authorLabel(
  prompt: CommunityPromptInterface,
  copy: CommunityCopyInterface,
): string {
  if (prompt.isMine) {
    return prompt.isAnonymous ? copy.byYouAnonymously : copy.byYou;
  }

  return prompt.authorName === null
    ? copy.anonymous
    : copy.byAuthor(prompt.authorName);
}

/** A community prompt as dealt in the deck: who shared it, and what the reader can do with it. */
function CommunityPromptCard({
  prompt,
  isSignedIn,
  isVotePending,
  signInHref,
  copy,
  onVote,
  onReport,
  onDelete,
}: CommunityPromptCardProps): ReactElement {
  return (
    <PromptCard
      prompt={prompt}
      badge={
        <PromptBadge icon={Users} testId="community-prompt-badge">
          {copy.communityPrompts}
          <span aria-hidden> · </span>
          <span className="normal-case" data-testid="community-prompt-author">
            {authorLabel(prompt, copy)}
          </span>
        </PromptBadge>
      }
    >
      {/* The controls sit on the draggable card, so a tap on them mustn't start a swipe. */}
      <div
        className="flex items-center gap-2"
        onPointerDownCapture={(event) => event.stopPropagation()}
      >
        <CommunityVoteButton
          prompt={prompt}
          isSignedIn={isSignedIn}
          isPending={isVotePending}
          signInHref={signInHref}
          copy={copy}
          onVote={onVote}
        />
        {prompt.isMine ? (
          <CommunityConfirmDialog
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copy.deletePrompt}
                title={copy.deletePrompt}
                data-testid="community-prompt-delete"
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            }
            title={copy.deleteTitle}
            description={copy.deleteBody}
            confirmLabel={copy.deletePrompt}
            cancelLabel={copy.keepIt}
            onConfirm={onDelete}
            testId="community-delete-dialog"
          />
        ) : null}
        {!prompt.isMine && isSignedIn ? (
          <CommunityConfirmDialog
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copy.report}
                title={copy.report}
                data-testid="community-prompt-report"
              >
                <Flag className="size-4" aria-hidden />
              </Button>
            }
            title={copy.reportTitle}
            description={copy.reportBody}
            confirmLabel={copy.report}
            cancelLabel={copy.cancel}
            onConfirm={onReport}
            testId="community-report-dialog"
          />
        ) : null}
      </div>
    </PromptCard>
  );
}

export { CommunityPromptCard };
