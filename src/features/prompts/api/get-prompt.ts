import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { PromptFetchError, type PromptError } from "../types/errors";
import type { Language, PromptInterface } from "../types/prompt";
import { parsePromptCard } from "../utils/parse-prompt-card";

interface GetPromptOptions {
  id: number;
  language: Language;
}

/** One prompt in the given language, or `null` when there's no such prompt. */
async function getPrompt(
  supabase: SupabaseClient<Database>,
  { id, language }: GetPromptOptions,
): Promise<Result<PromptInterface | null, PromptError>> {
  const { data, error } = await supabase.rpc("prompt_card", {
    target_prompt_id: id,
    target_language: language,
  });

  if (error) {
    return err(new PromptFetchError(error.message));
  }

  if (data === null) {
    return ok(null);
  }

  return parsePromptCard(data);
}

export { getPrompt };
