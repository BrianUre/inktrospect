import type { Result } from "@/types/result";

import type { CommunityActionError, CommunityFieldErrorCode } from "./errors";

/** The languages prompts are written in; matches the database's `language` enum. */
type Language = "en" | "es" | "fr";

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

/** The collections the prompts page deals: the prompts we write, and the ones users share. */
type CollectionSlug = "app" | "community";

interface PromptFiltersInterface {
  collection: CollectionSlug;
  language: Language;
  categoryId: number | null;
  /** Only the app collection has tags. */
  tagId: number | null;
}

/** What the filter menu offers: every category, and the collection's popular tags. */
interface PromptFilterOptionsInterface {
  categories: CategoryInterface[];
  tags: TagInterface[];
}

/** A prompt in the community deck, with what the reader can do with it. */
interface CommunityPromptInterface extends PromptInterface {
  voteCount: number;
  hasVoted: boolean;
  isMine: boolean;
  isAnonymous: boolean;
  /** Null when the author posted anonymously or has no display name. */
  authorName: string | null;
}

/** The signed-in reader, as far as the community deck needs to know. */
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
  CommunityViewerInterface,
  Language,
  PromptFilterOptionsInterface,
  PromptFiltersInterface,
  PromptInterface,
  TagInterface,
};
