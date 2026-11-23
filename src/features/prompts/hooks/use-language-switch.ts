"use client";

import type { Language } from "../types/prompt";
import { resolveLanguage } from "../utils/language";
import { usePromptFilters } from "./use-prompt-filters";

interface UseLanguageSwitchInterface {
  language: Language;
  switchLanguage: (value: string) => Promise<void>;
}

/** The deck's language and the one way to change it, shared by every language control. */
function useLanguageSwitch(): UseLanguageSwitchInterface {
  const { filters, setFilters } = usePromptFilters();

  async function switchLanguage(value: string): Promise<void> {
    const language: Language = resolveLanguage(value);
    if (language === filters.lang) {
      return;
    }
    // Tag ids are language-specific names, so a tag filter wouldn't carry over meaningfully.
    await setFilters({ lang: language, tag: null });
  }

  return { language: filters.lang, switchLanguage };
}

export { useLanguageSwitch };
