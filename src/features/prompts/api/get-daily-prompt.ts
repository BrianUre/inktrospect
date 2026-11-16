import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { PromptFetchError, type PromptError } from "../types/errors";
import type { Language, PromptInterface } from "../types/prompt";
import { parsePromptCard } from "../utils/parse-prompt-card";

async function getDailyPrompt(
  supabase: SupabaseClient<Database>,
  language: Language,
): Promise<Result<PromptInterface | null, PromptError>> {
  const { data, error } = await supabase.rpc("get_daily_prompt", {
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

export { getDailyPrompt };
