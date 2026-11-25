import type {
  CategoryInterface,
  CommunityPromptInputInterface,
  CommunityPromptInterface,
  CommunityViewerInterface,
} from "../types/prompt";

/** Sets the reader's vote on a prompt, keeping its count in step. A vote already in that state is left alone. */
function withVote(
  prompt: CommunityPromptInterface,
  hasVoted: boolean,
): CommunityPromptInterface {
  if (prompt.hasVoted === hasVoted) {
    return prompt;
  }

  return {
    ...prompt,
    hasVoted,
    voteCount: Math.max(prompt.voteCount + (hasVoted ? 1 : -1), 0),
  };
}

/**
 * The prompt a reader just shared, as the deck would receive it from the server: theirs,
 * unvoted, credited the way they asked. Lets the deck deal it at once instead of reloading.
 */
function buildSharedPrompt({
  id,
  input,
  category,
  viewer,
}: {
  id: number;
  input: CommunityPromptInputInterface;
  category: CategoryInterface;
  viewer: CommunityViewerInterface;
}): CommunityPromptInterface {
  return {
    id,
    content: input.content,
    category,
    tags: [],
    voteCount: 0,
    hasVoted: false,
    isMine: true,
    isAnonymous: input.isAnonymous,
    authorName: input.isAnonymous ? null : viewer.displayName,
  };
}

export { buildSharedPrompt, withVote };
