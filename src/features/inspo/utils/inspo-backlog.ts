import type {
  InspoBacklogInterface,
  InspoIdeaChange,
  InspoIdeaInterface,
} from "../types/inspo";

// ISO timestamps from Postgres sort correctly as strings.
function byNewest(first: string, second: string): number {
  return second.localeCompare(first);
}

/** Open ideas newest first; done ideas most recently finished first. */
function splitInspoIdeas(ideas: InspoIdeaInterface[]): InspoBacklogInterface {
  const open = ideas
    .filter((idea) => idea.completedAt === null)
    .toSorted((first, second) => byNewest(first.createdAt, second.createdAt));
  const done = ideas
    .filter((idea) => idea.completedAt !== null)
    .toSorted((first, second) =>
      byNewest(first.completedAt ?? "", second.completedAt ?? ""),
    );

  return { open, done };
}

/** Applies a change before the server confirms it, so the list responds instantly. */
function applyInspoIdeaChange(
  ideas: InspoIdeaInterface[],
  change: InspoIdeaChange,
): InspoIdeaInterface[] {
  if (change.type === "remove") {
    return ideas.filter((idea) => idea.id !== change.id);
  }

  const completedAt = change.type === "complete" ? change.completedAt : null;

  return ideas.map((idea) =>
    idea.id === change.id ? { ...idea, completedAt } : idea,
  );
}

export { applyInspoIdeaChange, splitInspoIdeas };
