"use client";

import type { ReactElement } from "react";

import { Chip } from "@/components/ui/chip";

import { usePromptFilters } from "../hooks/use-prompt-filters";
import type { CommunitySort } from "../types/prompt";
import { getCommunityCopy } from "../utils/community-copy";

function CommunitySortSwitch(): ReactElement {
  const { filters, setFilters } = usePromptFilters();
  const copy = getCommunityCopy(filters.lang);
  const options: { sort: CommunitySort; label: string }[] = [
    { sort: "newest", label: copy.sortNewest },
    { sort: "top", label: copy.sortTop },
  ];

  return (
    <div
      role="group"
      aria-label={copy.sortLabel}
      className="flex items-center gap-2"
    >
      {options.map(({ sort, label }) => (
        <Chip
          key={sort}
          isSelected={filters.sort === sort}
          onClick={() => setFilters({ sort })}
          data-testid={`community-sort-${sort}`}
        >
          {label}
        </Chip>
      ))}
    </div>
  );
}

export { CommunitySortSwitch };
