"use client";

import { Languages } from "lucide-react";
import type { ChangeEvent, ReactElement } from "react";

import { usePromptFilters } from "../hooks/use-prompt-filters";
import type { Language } from "../types/prompt";
import { LANGUAGE_LABELS, LANGUAGES, resolveLanguage } from "../utils/language";
import { getUiCopy } from "../utils/ui-copy";

function LanguageSwitcher(): ReactElement {
  const { filters, setFilters } = usePromptFilters();
  const copy = getUiCopy(filters.lang);

  async function handleChange(
    event: ChangeEvent<HTMLSelectElement>,
  ): Promise<void> {
    const language: Language = resolveLanguage(event.target.value);
    // Tag ids are language-specific names, so a tag filter wouldn't carry over meaningfully.
    await setFilters({ lang: language, tag: null });
  }

  return (
    <label className="relative inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 py-1 pr-3 pl-3 text-sm text-slate-700 shadow-sm backdrop-blur focus-within:ring-2 focus-within:ring-slate-400 hover:bg-white">
      <Languages className="size-4" aria-hidden />
      <span className="sr-only">{copy.language}</span>
      <select
        value={filters.lang}
        onChange={handleChange}
        className="cursor-pointer appearance-none bg-transparent pr-1 focus:outline-none"
      >
        {LANGUAGES.map((language) => (
          <option key={language} value={language}>
            {LANGUAGE_LABELS[language]}
          </option>
        ))}
      </select>
    </label>
  );
}

export { LanguageSwitcher };
