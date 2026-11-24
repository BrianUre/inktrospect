import type { CommunityPromptInterface } from "../types/prompt";

/** How many community prompts one request loads. */
const COMMUNITY_PAGE_SIZE = 20;

/**
 * Appends the next page, skipping prompts already listed: a prompt shared or
 * voted on since the last page shifts the offsets by a row or two.
 */
function appendPage(
  prompts: CommunityPromptInterface[],
  page: CommunityPromptInterface[],
): CommunityPromptInterface[] {
  const knownIds = new Set(prompts.map((prompt) => prompt.id));

  return [...prompts, ...page.filter((prompt) => !knownIds.has(prompt.id))];
}

/** A short page means the server had nothing more to give. */
function hasMorePages(page: CommunityPromptInterface[]): boolean {
  return page.length === COMMUNITY_PAGE_SIZE;
}

/** Sets the reader's vote on one prompt, keeping its count in step. Votes already in that state are left alone. */
function setVote(
  prompts: CommunityPromptInterface[],
  { promptId, hasVoted }: { promptId: number; hasVoted: boolean },
): CommunityPromptInterface[] {
  return prompts.map((prompt) => {
    if (prompt.id !== promptId || prompt.hasVoted === hasVoted) {
      return prompt;
    }

    return {
      ...prompt,
      hasVoted,
      voteCount: Math.max(prompt.voteCount + (hasVoted ? 1 : -1), 0),
    };
  });
}

function removePrompt(
  prompts: CommunityPromptInterface[],
  promptId: number,
): CommunityPromptInterface[] {
  return prompts.filter((prompt) => prompt.id !== promptId);
}

export { appendPage, COMMUNITY_PAGE_SIZE, hasMorePages, removePrompt, setVote };
