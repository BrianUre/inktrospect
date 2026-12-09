import { DataAccessError } from "@/data-access/data-access-error";

import type { CommunityPromptInterface } from "../types/prompt";
import { buildPrompt } from "./prompt-fixtures";

function buildCommunityPrompt(
  id: number,
  overrides: Partial<CommunityPromptInterface> = {},
): CommunityPromptInterface {
  return {
    ...buildPrompt(id),
    voteCount: 2,
    hasVoted: false,
    isMine: false,
    isAnonymous: false,
    authorName: "Ada",
    ...overrides,
  };
}

const sharedPrompt = buildCommunityPrompt(11);
const otherSharedPrompt = buildCommunityPrompt(12);
const votedPrompt = buildCommunityPrompt(13, { hasVoted: true, voteCount: 1 });

/** A prompt as the rows of `get_collection_prompts` come back. */
const communityPromptRow: unknown = {
  card: buildPrompt(11),
  vote_count: 2,
  has_voted: false,
  is_mine: false,
  is_anonymous: false,
  author_name: "Ada",
  added_at: "2026-11-24T12:00:00+00:00",
};

const anonymousPromptRow: unknown = {
  card: buildPrompt(14),
  vote_count: 0,
  has_voted: false,
  is_mine: false,
  is_anonymous: true,
  author_name: null,
  added_at: "2026-11-24T12:00:00+00:00",
};

const communityPromptRowWithoutCount: unknown = {
  card: buildPrompt(15),
  has_voted: false,
  is_mine: false,
  is_anonymous: false,
  author_name: null,
};

/** What a reader just shared, and how the deck should deal it. */
const sharedSubmission = {
  id: 77,
  input: {
    content: "What made you smile today?",
    language: "en",
    categoryId: 3,
    isAnonymous: true,
  },
  category: { id: 3, slug: "gratitude", name: "Gratitude" },
  viewer: { displayName: "Ada" },
} as const;

const dealtSharedPrompt: CommunityPromptInterface = {
  id: 77,
  content: "What made you smile today?",
  category: { id: 3, slug: "gratitude", name: "Gratitude" },
  tags: [],
  voteCount: 0,
  hasVoted: false,
  isMine: true,
  isAnonymous: true,
  authorName: null,
};

/** Form fields as the share form sends them. */
const shareFormFields = {
  valid: {
    content: "  What made you\n smile   today?  ",
    language: "es",
    categoryId: "3",
    isAnonymous: null,
  },
  anonymous: {
    content: "What made you smile today?",
    language: "en",
    categoryId: "3",
    isAnonymous: "on",
  },
  tooShort: {
    content: "  Why?      ",
    language: "en",
    categoryId: "3",
    isAnonymous: null,
  },
  tooLong: {
    content: "a".repeat(501),
    language: "en",
    categoryId: "3",
    isAnonymous: null,
  },
  withoutCategory: {
    content: "What made you smile today?",
    language: "en",
    categoryId: "",
    isAnonymous: null,
  },
  unknownLanguage: {
    content: "What made you smile today?",
    language: "de",
    categoryId: "3",
    isAnonymous: null,
  },
};

const parsedShareInput = {
  valid: {
    content: "What made you smile today?",
    language: "es",
    categoryId: 3,
    isAnonymous: false,
  },
};

const promptIds = {
  valid: 42,
  negative: -1,
  fractional: 1.5,
};

/** Errors as the data-access layer returns them from the community writes. */
const databaseErrors = {
  invalidInput: new DataAccessError(
    "invalid-input",
    "A prompt is 10 to 500 characters long",
  ),
  duplicate: new DataAccessError("conflict", "This prompt already exists"),
  rateLimited: new DataAccessError(
    "rate-limited",
    "Too many prompts submitted in the last hour",
  ),
  refusedByPolicy: new DataAccessError(
    "forbidden",
    "new row violates row-level security policy",
  ),
  missingPrompt: new DataAccessError(
    "missing-reference",
    "insert or update violates foreign key constraint",
  ),
  alreadyVoted: new DataAccessError(
    "already-exists",
    "duplicate key value violates unique constraint",
  ),
  unexpected: new DataAccessError("unknown", "connection failure"),
};

const failureCodes = {
  invalidInput: "INVALID_COMMUNITY_PROMPT_INPUT",
  duplicate: "DUPLICATE_PROMPT",
  rateLimited: "COMMUNITY_RATE_LIMITED",
  unavailable: "PROMPT_UNAVAILABLE",
  unexpected: "COMMUNITY_WRITE_FAILED",
  invalidPromptId: "INVALID_PROMPT_ID",
};

const fieldErrorCodes = {
  tooShort: { content: "CONTENT_TOO_SHORT" },
  tooLong: { content: "CONTENT_TOO_LONG" },
  withoutCategory: { categoryId: "CATEGORY_REQUIRED" },
  unknownLanguage: { language: "LANGUAGE_REQUIRED" },
};

const newEntryPrompt = { id: 7, content: "Who do you miss?" };
const newEntryHrefForPrompt =
  "/journal/new#prompt=7&lang=fr&text=Who+do+you+miss%3F";

export {
  anonymousPromptRow,
  buildCommunityPrompt,
  communityPromptRow,
  communityPromptRowWithoutCount,
  databaseErrors,
  dealtSharedPrompt,
  failureCodes,
  fieldErrorCodes,
  newEntryHrefForPrompt,
  newEntryPrompt,
  otherSharedPrompt,
  parsedShareInput,
  promptIds,
  shareFormFields,
  sharedPrompt,
  sharedSubmission,
  votedPrompt,
};
