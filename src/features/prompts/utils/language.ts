import type { Language } from "../types/prompt";

const LANGUAGES = ["en", "es", "fr"] as const satisfies readonly Language[];

const DEFAULT_LANGUAGE: Language = "en";

const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
};

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value);
}

function resolveLanguage(value: unknown): Language {
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}

export {
  DEFAULT_LANGUAGE,
  LANGUAGE_LABELS,
  LANGUAGES,
  isLanguage,
  resolveLanguage,
};
