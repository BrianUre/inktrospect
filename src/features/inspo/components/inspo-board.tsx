import type { ReactElement } from "react";

import { getDataAccess } from "@/data-access/server";

import { InspoPreview } from "./inspo-preview";
import { InspoWorkspace } from "./inspo-workspace";

/** The Inspo page is in English; prompts are the only translated content so far. */
const INSPO_LANGUAGE = "en";

/** The Inspo page body. Reads the session, so render it inside a `<Suspense>`. */
async function InspoBoard(): Promise<ReactElement> {
  const { session, inspo, prompts } = await getDataAccess();
  const user = await session.findSignedInUser();

  // Anyone can open the page; only a signed-in user has a backlog.
  if (user === null) {
    return <InspoPreview />;
  }

  // Ideas borrow the prompt categories.
  const [ideas, categories] = await Promise.all([
    inspo.findIdeasOf(user.id),
    prompts.findCategories(INSPO_LANGUAGE),
  ]);

  // Infrastructure failure: let the route's error boundary offer a retry.
  if (!ideas.ok) {
    throw new Error(ideas.error.message);
  }

  if (!categories.ok) {
    throw new Error(categories.error.message);
  }

  return <InspoWorkspace ideas={ideas.value} categories={categories.value} />;
}

export { InspoBoard };
