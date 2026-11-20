"use client";

import type { ReactElement } from "react";

import { Chip } from "@/components/ui/chip";

import type { InspoCategoryInterface } from "../types/inspo";

interface InspoCategoryPickerProps {
  categories: InspoCategoryInterface[];
  value: number | null;
  onChange: (categoryId: number | null) => void;
  labelId: string;
}

/** Optional single choice; picking the selected category again clears it. */
function InspoCategoryPicker({
  categories,
  value,
  onChange,
  labelId,
}: InspoCategoryPickerProps): ReactElement {
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="flex flex-wrap gap-2"
    >
      <input type="hidden" name="categoryId" value={value ?? ""} />
      {categories.map((category) => {
        const isSelected = category.id === value;

        return (
          <Chip
            key={category.id}
            isSelected={isSelected}
            onClick={() => onChange(isSelected ? null : category.id)}
            data-testid={`inspo-category-${category.slug}`}
          >
            {category.name}
          </Chip>
        );
      })}
    </div>
  );
}

export { InspoCategoryPicker };
