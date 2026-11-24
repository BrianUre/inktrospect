"use client";

import { Flag, PenLine, Trash2 } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { Button, buttonVariants } from "@/components/ui/button";

import type { CommunityPromptInterface, Language } from "../types/prompt";
import { getCategoryTheme } from "../utils/category-theme";
import type { CommunityCopyInterface } from "../utils/community-copy";
import { newEntryHref } from "../utils/new-entry-href";
import { getUiCopy } from "../utils/ui-copy";
import { CommunityConfirmDialog } from "./community-confirm-dialog";
import { CommunityVoteButton } from "./community-vote-button";

interface CommunityPromptItemProps {
  prompt: CommunityPromptInterface;
  language: Language;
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

function CommunityPromptItem({
  prompt,
  language,
  isSignedIn,
  isVotePending,
  signInHref,
  copy,
  onVote,
  onReport,
  onDelete,
}: CommunityPromptItemProps): ReactElement {
  const { color } = getCategoryTheme(prompt.category.slug);
  const { writeAboutThis } = getUiCopy(language);

  return (
    <article
      className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      data-testid="community-prompt"
      data-prompt-id={prompt.id}
    >
      <p className="font-display text-xl leading-snug text-balance break-words text-slate-900 md:text-2xl">
        {prompt.content}
      </p>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden
          />
          {prompt.category.name}
        </span>
        <span aria-hidden>·</span>
        <span data-testid="community-prompt-author">
          {authorLabel(prompt, copy)}
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <CommunityVoteButton
          prompt={prompt}
          isSignedIn={isSignedIn}
          isPending={isVotePending}
          signInHref={signInHref}
          copy={copy}
          onVote={onVote}
        />
        <Link
          href={newEntryHref({ prompt, language })}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
          data-testid="community-prompt-write"
        >
          <PenLine className="size-4" aria-hidden />
          {writeAboutThis}
        </Link>
        <div className="ml-auto">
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
      </div>
    </article>
  );
}

export { CommunityPromptItem };
