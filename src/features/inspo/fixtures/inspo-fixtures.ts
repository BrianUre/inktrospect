import { DataAccessError } from "@/data-access/data-access-error";

import type { InspoIdeaInterface } from "../types/inspo";

const title = {
  valid: "What Mom said on Sunday",
  padded: "   What Mom said on Sunday   ",
  blank: "    ",
  tooLong: "a".repeat(121),
};

const description = {
  valid: "She said she's proud of me.",
  padded: "  She said she's proud of me.  ",
  blank: "   ",
  tooLong: "a".repeat(2001),
};

const categoryId = {
  submitted: "3",
  parsed: 3,
  empty: "",
  malformed: "relationships",
  negative: "-2",
};

const titleFieldErrorKey = "title";
const categoryFieldErrorKey = "categoryId";

const ideaId = {
  submitted: "42",
  parsed: 42,
};

/** Ids that don't point at any idea, or aren't ids at all. */
const invalidIdeaIds: unknown[] = ["abc", "0", -1, 1.5, null, ["42"]];

const invalidIdeaIdCode = "INVALID_INSPO_IDEA_ID";

const databaseError = {
  rateLimited: new DataAccessError(
    "rate-limited",
    "Too many ideas added in the last minute",
  ),
  backlogFull: new DataAccessError("limit-reached", "The idea backlog is full"),
  noRow: new DataAccessError(
    "not-found",
    "JSON object requested, 0 rows returned",
  ),
  unexpected: new DataAccessError("unknown", "connection failure"),
};

const writeFailureCode = {
  rateLimited: "INSPO_RATE_LIMITED",
  backlogFull: "INSPO_BACKLOG_FULL",
  notFound: "INSPO_IDEA_NOT_FOUND",
  saveFailed: "INSPO_IDEA_SAVE_FAILED",
};

function buildIdea(
  id: number,
  createdAt: string,
  completedAt: string | null = null,
): InspoIdeaInterface {
  return {
    id,
    title: `Idea number ${id}`,
    description: null,
    categoryId: null,
    createdAt,
    completedAt,
  };
}

const olderOpenIdea = buildIdea(1, "2026-11-16T09:00:00+00:00");
const newerOpenIdea = buildIdea(2, "2026-11-18T09:00:00+00:00");
const earlierDoneIdea = buildIdea(
  3,
  "2026-11-10T09:00:00+00:00",
  "2026-11-12T20:00:00+00:00",
);
const laterDoneIdea = buildIdea(
  4,
  "2026-11-09T09:00:00+00:00",
  "2026-11-15T20:00:00+00:00",
);

const mixedIdeas = [
  olderOpenIdea,
  laterDoneIdea,
  newerOpenIdea,
  earlierDoneIdea,
];

const completionTimestamp = "2026-11-19T21:00:00.000Z";

export {
  categoryFieldErrorKey,
  categoryId,
  completionTimestamp,
  databaseError,
  description,
  earlierDoneIdea,
  ideaId,
  invalidIdeaIdCode,
  invalidIdeaIds,
  laterDoneIdea,
  mixedIdeas,
  newerOpenIdea,
  olderOpenIdea,
  title,
  titleFieldErrorKey,
  writeFailureCode,
};
