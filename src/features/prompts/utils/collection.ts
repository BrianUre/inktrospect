import type { CollectionSlug, CommunitySort } from "../types/prompt";

const COLLECTIONS = [
  "app",
  "community",
] as const satisfies readonly CollectionSlug[];

const DEFAULT_COLLECTION: CollectionSlug = "app";

const COMMUNITY_SORTS = [
  "newest",
  "top",
] as const satisfies readonly CommunitySort[];

const DEFAULT_COMMUNITY_SORT: CommunitySort = "newest";

function resolveCollection(value: unknown): CollectionSlug {
  return (
    COLLECTIONS.find((collection) => collection === value) ?? DEFAULT_COLLECTION
  );
}

function resolveCommunitySort(value: unknown): CommunitySort {
  return (
    COMMUNITY_SORTS.find((sort) => sort === value) ?? DEFAULT_COMMUNITY_SORT
  );
}

export {
  COLLECTIONS,
  COMMUNITY_SORTS,
  DEFAULT_COLLECTION,
  DEFAULT_COMMUNITY_SORT,
  resolveCollection,
  resolveCommunitySort,
};
