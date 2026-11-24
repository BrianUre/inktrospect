"use client";

import type { ReactElement } from "react";

import { cn } from "@/utils/cn";

import { usePromptFilters } from "../hooks/use-prompt-filters";
import type { CollectionSlug } from "../types/prompt";
import { getCommunityCopy } from "../utils/community-copy";

/** Switches the prompts page between our prompts (a deck) and the community's (a list). */
function CollectionSwitch(): ReactElement {
  const { filters, setFilters, isPending } = usePromptFilters();
  const copy = getCommunityCopy(filters.lang);
  const options: { collection: CollectionSlug; label: string }[] = [
    { collection: "app", label: copy.appPrompts },
    { collection: "community", label: copy.communityPrompts },
  ];

  async function handleSelect(collection: CollectionSlug): Promise<void> {
    // Tags and sorting belong to one view each; the category carries over.
    await setFilters({ collection, tag: null, sort: null });
  }

  return (
    <div
      role="group"
      aria-label={copy.collectionLabel}
      aria-busy={isPending}
      className="inline-flex rounded-full border border-slate-200 bg-white/80 p-1 shadow-sm backdrop-blur"
      data-testid="prompt-collection-switch"
    >
      {options.map(({ collection, label }) => {
        const isSelected = filters.collection === collection;

        return (
          <button
            key={collection}
            type="button"
            aria-pressed={isSelected}
            onClick={() => handleSelect(collection)}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition duration-150 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95",
              isSelected
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900",
            )}
            data-testid={`prompt-collection-${collection}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export { CollectionSwitch };
