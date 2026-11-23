import type { ReactElement } from "react";

import { completeInspoIdea } from "@/features/inspo/actions/complete-inspo-idea";
import { getInspoIdea } from "@/features/inspo/api/get-inspo-idea";
import { JournalNewBoard } from "@/features/journal/components/journal-new-board";
import type { JournalEntrySource } from "@/features/journal/types/journal";
import { parseNewEntrySearchParams } from "@/features/journal/utils/new-entry-search-params";
import { getPrompt } from "@/features/prompts/api/get-prompt";
import { createClient } from "@/lib/supabase/server";

interface NewEntryLoaderProps {
  searchParams: PageProps<"/journal/new">["searchParams"];
}

interface ResolvedSourceInterface {
  source: JournalEntrySource | null;
  markSourceDone: (() => Promise<{ ok: boolean }>) | null;
}

/**
 * Resolves what the new entry answers. This is where the features meet: the
 * journal only receives the text to copy into the entry, and, for an Inspo
 * idea, an action already bound to it.
 */
async function resolveSource(
  searchParams: Awaited<NewEntryLoaderProps["searchParams"]>,
): Promise<ResolvedSourceInterface> {
  const { promptId, language, inspoIdeaId } =
    parseNewEntrySearchParams(searchParams);
  const supabase = await createClient();

  if (promptId !== null) {
    const prompt = await getPrompt(supabase, { id: promptId, language });

    // A prompt that can't be loaded just means a blank entry.
    if (!prompt.ok || prompt.value === null) {
      return { source: null, markSourceDone: null };
    }

    return {
      source: {
        type: "prompt",
        promptId,
        text: prompt.value.content,
        language,
      },
      markSourceDone: null,
    };
  }

  if (inspoIdeaId !== null) {
    const idea = await getInspoIdea(supabase, inspoIdeaId);

    if (!idea.ok || idea.value === null) {
      return { source: null, markSourceDone: null };
    }

    return {
      source: { type: "inspo", ideaId: inspoIdeaId, text: idea.value.title },
      markSourceDone:
        idea.value.completedAt === null
          ? completeInspoIdea.bind(null, inspoIdeaId)
          : null,
    };
  }

  return { source: null, markSourceDone: null };
}

function toReturnPath(
  searchParams: Awaited<NewEntryLoaderProps["searchParams"]>,
): string {
  const query = new URLSearchParams();

  Object.entries(searchParams).forEach(([name, value]) => {
    const first = Array.isArray(value) ? value[0] : value;

    if (first !== undefined) {
      query.set(name, first);
    }
  });

  const queryString = query.toString();

  return queryString === "" ? "/journal/new" : `/journal/new?${queryString}`;
}

async function NewEntryLoader({
  searchParams,
}: NewEntryLoaderProps): Promise<ReactElement> {
  const resolvedSearchParams = await searchParams;
  const { source, markSourceDone } = await resolveSource(resolvedSearchParams);

  return (
    <JournalNewBoard
      source={source}
      markSourceDone={markSourceDone}
      returnPath={toReturnPath(resolvedSearchParams)}
    />
  );
}

export { NewEntryLoader };
