"use client";

import {
  parseAsInteger,
  parseAsStringLiteral,
  type UseQueryStatesReturn,
  useQueryStates,
} from "nuqs";
import { useTransition } from "react";

import {
  COLLECTIONS,
  COMMUNITY_SORTS,
  DEFAULT_COLLECTION,
  DEFAULT_COMMUNITY_SORT,
} from "../utils/collection";
import { DEFAULT_LANGUAGE, LANGUAGES } from "../utils/language";

const promptSearchParams = {
  collection: parseAsStringLiteral(COLLECTIONS).withDefault(DEFAULT_COLLECTION),
  sort: parseAsStringLiteral(COMMUNITY_SORTS).withDefault(
    DEFAULT_COMMUNITY_SORT,
  ),
  category: parseAsInteger,
  tag: parseAsInteger,
  lang: parseAsStringLiteral(LANGUAGES).withDefault(DEFAULT_LANGUAGE),
};

/**
 * Filter state lives in the URL so a filtered deck is shareable. Updates are
 * not shallow: the server re-renders the page with a fresh batch.
 */
type PromptSearchParamsState = UseQueryStatesReturn<typeof promptSearchParams>;

interface UsePromptFiltersInterface {
  filters: PromptSearchParamsState[0];
  setFilters: PromptSearchParamsState[1];
  isPending: boolean;
}

function usePromptFilters(): UsePromptFiltersInterface {
  const [isPending, startTransition] = useTransition();
  const [filters, setFilters] = useQueryStates(promptSearchParams, {
    shallow: false,
    history: "push",
    startTransition,
  });

  return { filters, setFilters, isPending };
}

export { usePromptFilters };
