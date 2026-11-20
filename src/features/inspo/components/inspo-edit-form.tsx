"use client";

import { useActionState, type ReactElement } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";

import { updateInspoIdea } from "../actions/update-inspo-idea";
import type {
  InspoActionResult,
  InspoCategoryInterface,
  InspoIdeaInputInterface,
  InspoIdeaInterface,
} from "../types/inspo";
import { InspoIdeaFields } from "./inspo-idea-fields";

interface InspoEditFormProps {
  idea: InspoIdeaInterface;
  categories: InspoCategoryInterface[];
  onClose: () => void;
}

interface EditStateInterface {
  result: InspoActionResult<InspoIdeaInputInterface> | null;
  values: InspoIdeaInputInterface;
}

function InspoEditForm({
  idea,
  categories,
  onClose,
}: InspoEditFormProps): ReactElement {
  async function submitEdit(
    previous: EditStateInterface,
    formData: FormData,
  ): Promise<EditStateInterface> {
    const result = await updateInspoIdea(formData);

    if (result.ok) {
      onClose();

      return { result, values: result.value };
    }

    if (result.error.code !== "INVALID_INSPO_IDEA_INPUT") {
      toast.error(result.error.message);
    }

    // React resets the form after the action, so keep what the user typed.
    const description = formData.get("description");

    return {
      result,
      values: {
        title: String(formData.get("title") ?? ""),
        description: description === null ? null : String(description),
        categoryId: previous.values.categoryId,
      },
    };
  }

  const [state, formAction] = useActionState(submitEdit, {
    result: null,
    values: {
      title: idea.title,
      description: idea.description,
      categoryId: idea.categoryId,
    },
  });
  const fieldErrors =
    state.result !== null && !state.result.ok
      ? state.result.error.fieldErrors
      : {};

  return (
    <form
      action={formAction}
      className="flex flex-1 flex-col gap-4"
      data-testid="inspo-edit-form"
    >
      <input type="hidden" name="id" value={idea.id} />
      <InspoIdeaFields
        idPrefix={`inspo-edit-${idea.id}`}
        categories={categories}
        defaults={state.values}
        fieldErrors={fieldErrors}
        isDetailsVisible
      />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <SubmitButton data-testid="inspo-edit-save">Save</SubmitButton>
      </div>
    </form>
  );
}

export { InspoEditForm };
