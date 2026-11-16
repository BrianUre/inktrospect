"use client";

import { ChevronDown, Languages } from "lucide-react";
import type { ReactElement } from "react";

import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/utils/cn";

import { usePromptFilters } from "../hooks/use-prompt-filters";
import type { Language } from "../types/prompt";
import { LANGUAGE_LABELS, LANGUAGES, resolveLanguage } from "../utils/language";
import { getUiCopy } from "../utils/ui-copy";

function LanguageSwitcher(): ReactElement {
  const { filters, setFilters } = usePromptFilters();
  const copy = getUiCopy(filters.lang);

  async function handleValueChange(value: string): Promise<void> {
    const language: Language = resolveLanguage(value);
    if (language === filters.lang) {
      return;
    }
    // Tag ids are language-specific names, so a tag filter wouldn't carry over meaningfully.
    await setFilters({ lang: language, tag: null });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={copy.language}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "group gap-1.5 pr-2.5 pl-3 data-[state=open]:bg-white",
        )}
        data-testid="language-switcher-trigger"
      >
        <Languages className="size-4 text-slate-500" aria-hidden />
        <span>{LANGUAGE_LABELS[filters.lang]}</span>
        <ChevronDown
          className="size-3.5 text-slate-400 transition-transform duration-200 group-data-[state=open]:rotate-180"
          aria-hidden
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-52 rounded-2xl border border-slate-200 p-1.5 shadow-xl ring-0"
        data-testid="language-switcher-menu"
      >
        <DropdownMenuLabel className="px-2.5 pt-1.5 pb-1 text-xs font-normal tracking-wide text-slate-500 uppercase">
          {copy.language}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="mx-1 my-1 bg-slate-100" />
        <DropdownMenuRadioGroup
          value={filters.lang}
          onValueChange={handleValueChange}
        >
          {LANGUAGES.map((language) => (
            <DropdownMenuRadioItem
              key={language}
              value={language}
              className="cursor-pointer gap-3 rounded-xl py-2 pr-9 pl-2.5 text-slate-700 data-[state=checked]:font-medium data-[state=checked]:text-slate-900 [&_[data-slot=dropdown-menu-radio-item-indicator]]:right-3"
              data-testid={`language-switcher-option-${language}`}
            >
              <span
                className="inline-flex h-6 w-8 items-center justify-center rounded-md bg-slate-100 text-[0.65rem] font-semibold tracking-wider text-slate-500 uppercase"
                aria-hidden
              >
                {language}
              </span>
              <span lang={language}>{LANGUAGE_LABELS[language]}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { LanguageSwitcher };
