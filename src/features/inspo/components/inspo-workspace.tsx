"use client";

import { useOptimistic, useTransition, type ReactElement } from "react";
import { toast } from "sonner";

import { completeInspoIdea } from "../actions/complete-inspo-idea";
import { deleteInspoIdea } from "../actions/delete-inspo-idea";
import { reopenInspoIdea } from "../actions/reopen-inspo-idea";
import type {
  InspoActionResult,
  InspoCategoryInterface,
  InspoIdeaChange,
  InspoIdeaInterface,
} from "../types/inspo";
import { applyInspoIdeaChange, splitInspoIdeas } from "../utils/inspo-backlog";
import { InspoCaptureForm } from "./inspo-capture-form";
import { InspoDoneSection } from "./inspo-done-section";
import { InspoEmptyState } from "./inspo-empty-state";
import { InspoIdeaList } from "./inspo-idea-list";

interface InspoWorkspaceProps {
  ideas: InspoIdeaInterface[];
  categories: InspoCategoryInterface[];
}

function InspoWorkspace({
  ideas,
  categories,
}: InspoWorkspaceProps): ReactElement {
  const [optimisticIdeas, applyChange] = useOptimistic(
    ideas,
    applyInspoIdeaChange,
  );
  const [, startTransition] = useTransition();
  const backlog = splitInspoIdeas(optimisticIdeas);

  // The change shows at once; if the action fails, the transition ends and the
  // list falls back to the server's version.
  function runChange(
    change: InspoIdeaChange,
    action: (id: number) => Promise<InspoActionResult<null>>,
    onSuccess?: () => void,
  ): void {
    startTransition(async () => {
      applyChange(change);
      const result = await action(change.id);

      if (!result.ok) {
        toast.error(result.error.message);
        return;
      }

      onSuccess?.();
    });
  }

  function handleReopen(idea: InspoIdeaInterface): void {
    runChange({ type: "reopen", id: idea.id }, reopenInspoIdea);
  }

  function handleToggleDone(idea: InspoIdeaInterface): void {
    if (idea.completedAt !== null) {
      handleReopen(idea);
      return;
    }

    runChange(
      {
        type: "complete",
        id: idea.id,
        completedAt: new Date().toISOString(),
      },
      completeInspoIdea,
      () =>
        toast.success("Moved to Done", {
          action: { label: "Undo", onClick: () => handleReopen(idea) },
        }),
    );
  }

  function handleDelete(idea: InspoIdeaInterface): void {
    runChange({ type: "remove", id: idea.id }, deleteInspoIdea, () =>
      toast.success("Idea deleted"),
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <InspoCaptureForm categories={categories} />

      {backlog.open.length === 0 ? (
        <InspoEmptyState hasDoneIdeas={backlog.done.length > 0} />
      ) : (
        <InspoIdeaList
          ideas={backlog.open}
          categories={categories}
          onToggleDone={handleToggleDone}
          onDelete={handleDelete}
          label="Ideas to journal about"
          testId="inspo-open-list"
        />
      )}

      {backlog.done.length === 0 ? null : (
        <InspoDoneSection count={backlog.done.length}>
          <InspoIdeaList
            ideas={backlog.done}
            categories={categories}
            onToggleDone={handleToggleDone}
            onDelete={handleDelete}
            label="Done ideas"
            testId="inspo-done-list"
          />
        </InspoDoneSection>
      )}
    </div>
  );
}

export { InspoWorkspace };
