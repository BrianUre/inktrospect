import type { Language, PromptInterface } from "../types/prompt";

/**
 * Where "Write about this" goes. The prompt travels in the URL fragment, which
 * never reaches the server, so it can't tell which prompt an entry answers.
 */
function newEntryHref({
  prompt,
  language,
}: {
  prompt: Pick<PromptInterface, "id" | "content">;
  language: Language;
}): string {
  const fragment = new URLSearchParams({
    prompt: String(prompt.id),
    lang: language,
    text: prompt.content,
  });

  return `/journal/new#${fragment.toString()}`;
}

export { newEntryHref };
