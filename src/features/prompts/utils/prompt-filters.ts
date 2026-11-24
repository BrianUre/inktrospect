import type { PromptFiltersInterface } from "../types/prompt";
import { resolveCollection, resolveCommunitySort } from "./collection";
import { resolveLanguage } from "./language";

interface RawSearchParams {
  [key: string]: string | string[] | undefined;
}

function parsePositiveInteger(
  value: string | string[] | undefined,
): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function parsePromptFilters(
  searchParams: RawSearchParams,
): PromptFiltersInterface {
  const collection = resolveCollection(searchParams.collection);

  return {
    collection,
    language: resolveLanguage(searchParams.lang),
    categoryId: parsePositiveInteger(searchParams.category),
    // Community prompts have no tags, so a leftover tag mustn't empty the list.
    tagId: collection === "app" ? parsePositiveInteger(searchParams.tag) : null,
    sort: resolveCommunitySort(searchParams.sort),
  };
}

function hasActiveFilters({
  categoryId,
  tagId,
}: PromptFiltersInterface): boolean {
  return categoryId !== null || tagId !== null;
}

/** A stable string per filter combination, used to reset the deck or list when filters change. */
function filtersKey({
  collection,
  language,
  categoryId,
  tagId,
  sort,
}: PromptFiltersInterface): string {
  return `${collection}:${language}:${categoryId ?? "all"}:${tagId ?? "all"}:${sort}`;
}

export { filtersKey, hasActiveFilters, parsePromptFilters };
export type { RawSearchParams };
