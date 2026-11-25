import type { CollectionSlug } from "../types/prompt";

const COLLECTIONS = [
  "app",
  "community",
] as const satisfies readonly CollectionSlug[];

const DEFAULT_COLLECTION: CollectionSlug = "app";

function resolveCollection(value: unknown): CollectionSlug {
  return (
    COLLECTIONS.find((collection) => collection === value) ?? DEFAULT_COLLECTION
  );
}

export { COLLECTIONS, DEFAULT_COLLECTION, resolveCollection };
