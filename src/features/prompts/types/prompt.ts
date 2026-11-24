import type { Database } from "@/types/database";
import type { Result } from "@/types/result";

import type { CommunityActionError, CommunityFieldErrorCode } from "./errors";

type Language = Database["public"]["Enums"]["language"];

interface CategoryInterface {
  id: number;
  slug: string;
  name: string;
}

interface TagInterface {
  id: number;
  name: string;
}

interface PromptInterface {
  id: number;
  content: string;
  category: CategoryInterface;
  tags: TagInterface[];
}

/** The collections the prompts page lists: the prompts we write, and the ones users share. */
type CollectionSlug = "app" | "community";

type CommunitySort = "newest" | "top";

interface PromptFiltersInterface {
  collection: CollectionSlug;
  language: Language;
  categoryId: number | null;
  /** Only the app collection has tags. */
  tagId: number | null;
  /** Only the community list is sorted. */
  sort: CommunitySort;
}

/** A prompt in the community list, with what the reader can do with it. */
interface CommunityPromptInterface extends PromptInterface {
  voteCount: number;
  hasVoted: boolean;
  isMine: boolean;
  isAnonymous: boolean;
  /** Null when the author posted anonymously or has no display name. */
  authorName: string | null;
}

/** The signed-in reader, as far as the community list needs to know. */
interface CommunityViewerInterface {
  displayName: string | null;
}

/** What the share form submits, once validated. */
interface CommunityPromptInputInterface {
  content: string;
  language: Language;
  categoryId: number;
  isAnonymous: boolean;
}

/** How a community Server Action reports failure: codes only, so the page can word it in its language. */
interface CommunityActionFailureInterface {
  code: CommunityActionError["code"];
  fieldErrors: Partial<Record<string, CommunityFieldErrorCode>>;
}

/** Server Actions return plain data: error classes don't survive the trip to the client. */
type CommunityActionResult<T> = Result<T, CommunityActionFailureInterface>;

export type {
  CategoryInterface,
  CommunityActionFailureInterface,
  CommunityActionResult,
  CollectionSlug,
  CommunityPromptInputInterface,
  CommunityPromptInterface,
  CommunitySort,
  CommunityViewerInterface,
  Language,
  PromptFiltersInterface,
  PromptInterface,
  TagInterface,
};
