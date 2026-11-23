import type { JournalEntrySource, JournalLanguage } from "../types/journal";
import {
  parseJournalEntrySource,
  SOURCE_TEXT_MAX_LENGTH,
} from "./journal-entry-payload";

const LANGUAGES: readonly JournalLanguage[] = ["en", "es", "fr"];

function parseId(value: string | null): number | null {
  return value !== null && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : null;
}

function isLanguage(value: string | null): value is JournalLanguage {
  return LANGUAGES.some((language) => language === value);
}

/**
 * What a new entry answers, from the address's fragment:
 * `#prompt=12&lang=es&text=…` or `#inspo=7&text=…`. The fragment never leaves
 * the browser, so the server can't tell which prompt or idea an entry is about;
 * the text travels with it, so nothing has to be looked up either. Anything
 * malformed means a blank entry.
 */
function parseNewEntryFragment(fragment: string): JournalEntrySource | null {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const text = params.get("text")?.trim().slice(0, SOURCE_TEXT_MAX_LENGTH);
  const promptId = parseId(params.get("prompt"));
  const ideaId = parseId(params.get("inspo"));
  const language = params.get("lang");

  if (promptId !== null) {
    return parseJournalEntrySource({
      type: "prompt",
      promptId,
      text,
      language: isLanguage(language) ? language : "en",
    });
  }

  if (ideaId !== null) {
    return parseJournalEntrySource({ type: "inspo", ideaId, text });
  }

  return null;
}

export { parseNewEntryFragment };
