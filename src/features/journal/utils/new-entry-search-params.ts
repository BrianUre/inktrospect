import type { JournalLanguage } from "../types/journal";

type SearchParams = Record<string, string | string[] | undefined>;

interface NewEntrySearchParamsInterface {
  promptId: number | null;
  /** The language the prompt was read in, so the entry keeps that wording. */
  language: JournalLanguage;
  inspoIdeaId: number | null;
}

const LANGUAGES: readonly JournalLanguage[] = ["en", "es", "fr"];

/** A key that appears twice arrives as an array; the first value wins. */
function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseId(value: string | string[] | undefined): number | null {
  const first = firstValue(value);

  return first !== undefined && /^[1-9]\d{0,9}$/.test(first)
    ? Number(first)
    : null;
}

function isLanguage(value: string | undefined): value is JournalLanguage {
  return LANGUAGES.some((language) => language === value);
}

/** `/journal/new?prompt=12&lang=es` or `/journal/new?inspo=7`. Anything malformed is ignored. */
function parseNewEntrySearchParams(
  searchParams: SearchParams,
): NewEntrySearchParamsInterface {
  const language = firstValue(searchParams.lang);

  return {
    promptId: parseId(searchParams.prompt),
    language: isLanguage(language) ? language : "en",
    inspoIdeaId: parseId(searchParams.inspo),
  };
}

export { parseNewEntrySearchParams };
