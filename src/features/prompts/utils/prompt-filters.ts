import type { PromptFiltersInterface } from "../types/prompt";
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
  return {
    language: resolveLanguage(searchParams.lang),
    categoryId: parsePositiveInteger(searchParams.category),
    tagId: parsePositiveInteger(searchParams.tag),
  };
}

function hasActiveFilters({
  categoryId,
  tagId,
}: PromptFiltersInterface): boolean {
  return categoryId !== null || tagId !== null;
}

/** A stable string per filter combination, used to reset the deck when filters change. */
function filtersKey({
  language,
  categoryId,
  tagId,
}: PromptFiltersInterface): string {
  return `${language}:${categoryId ?? "all"}:${tagId ?? "all"}`;
}

export { filtersKey, hasActiveFilters, parsePromptFilters };
export type { RawSearchParams };
