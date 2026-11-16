"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { type ReactElement, useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { panelReveal } from "@/lib/animations/variants";
import { cn } from "@/utils/cn";

import type { PromptFilterOptionsInterface } from "../api/get-prompt-filter-options";
import { usePromptFilters } from "../hooks/use-prompt-filters";
import { getUiCopy } from "../utils/ui-copy";
import { Inkie } from "./inkie";

interface PromptFilterMenuProps {
  options: PromptFilterOptionsInterface;
  /** Category of the prompt on screen; drives which Inkie the trigger shows. */
  currentCategorySlug: string | null;
}

function PromptFilterMenu({
  options,
  currentCategorySlug,
}: PromptFilterMenuProps): ReactElement {
  const { filters, setFilters, isPending } = usePromptFilters();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const copy = getUiCopy(filters.lang);
  const hasFilters = filters.category !== null || filters.tag !== null;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== "Escape") {
        return;
      }

      setIsOpen(false);
      triggerRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent): void {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }

      setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    panelRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  async function handleCategory(categoryId: number): Promise<void> {
    await setFilters({
      category: filters.category === categoryId ? null : categoryId,
    });
  }

  async function handleTag(tagId: number): Promise<void> {
    await setFilters({ tag: filters.tag === tagId ? null : tagId });
  }

  async function handleClear(): Promise<void> {
    await setFilters({ category: null, tag: null });
  }

  return (
    <div className="relative flex flex-col items-center">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? copy.closeFilters : copy.openFilters}
        title={copy.openFilters}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className={cn(
          "relative cursor-pointer rounded-3xl p-2 transition duration-150 hover:scale-105 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95",
          isPending && "animate-pulse",
        )}
        data-testid="prompt-filter-trigger"
      >
        <Inkie categorySlug={currentCategorySlug} className="w-24 md:w-32" />
        {hasFilters ? (
          <span
            className="absolute top-2 right-2 size-3 rounded-full bg-slate-900 ring-2 ring-white"
            aria-hidden
          />
        ) : null}
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={copy.filterBy}
            tabIndex={-1}
            variants={panelReveal}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute top-full z-20 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl focus:outline-none"
            data-testid="prompt-filter-panel"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">{copy.filterBy}</span>
              <div className="flex items-center gap-1">
                {hasFilters ? (
                  <Button variant="ghost" size="sm" onClick={handleClear}>
                    {copy.clearFilters}
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={copy.closeFilters}
                  title={copy.closeFilters}
                  onClick={() => setIsOpen(false)}
                >
                  <X className="size-4" aria-hidden />
                </Button>
              </div>
            </div>

            <h2 className="sr-only">{copy.categories}</h2>
            <ul className="grid grid-cols-2 gap-2">
              {options.categories.map((category) => {
                const isSelected = filters.category === category.id;

                return (
                  <li key={category.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleCategory(category.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2 rounded-xl border p-2 text-left text-sm transition duration-150 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95",
                        isSelected
                          ? "border-slate-900 bg-slate-50 text-slate-900"
                          : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                      )}
                      data-testid="prompt-filter-category"
                    >
                      <Inkie
                        categorySlug={category.slug}
                        className="w-10 shrink-0"
                      />
                      <span className="truncate">{category.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {options.tags.length > 0 ? (
              <>
                <h2 className="mt-4 mb-2 text-sm text-slate-500">
                  {copy.tags}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {options.tags.map((tag) => (
                    <Chip
                      key={tag.id}
                      isSelected={filters.tag === tag.id}
                      onClick={() => handleTag(tag.id)}
                      data-testid="prompt-filter-tag"
                    >
                      #{tag.name}
                    </Chip>
                  ))}
                </div>
              </>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export { PromptFilterMenu };
