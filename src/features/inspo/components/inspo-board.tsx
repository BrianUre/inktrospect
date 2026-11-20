import type { ReactElement } from "react";

import { createClient } from "@/lib/supabase/server";

import { getInspoCategories } from "../api/get-inspo-categories";
import { getInspoIdeas } from "../api/get-inspo-ideas";
import { InspoPreview } from "./inspo-preview";
import { InspoWorkspace } from "./inspo-workspace";

/** The Inspo page body. Reads the session, so render it inside a `<Suspense>`. */
async function InspoBoard(): Promise<ReactElement> {
  const supabase = await createClient();
  const [ideas, categories] = await Promise.all([
    getInspoIdeas(supabase),
    getInspoCategories(supabase),
  ]);

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!ideas.ok) {
    throw new Error(ideas.error.userMessage);
  }

  // Anyone can open the page; only a signed-in user has a backlog.
  if (ideas.value === null) {
    return <InspoPreview />;
  }

  if (!categories.ok) {
    throw new Error(categories.error.userMessage);
  }

  return <InspoWorkspace ideas={ideas.value} categories={categories.value} />;
}

export { InspoBoard };
