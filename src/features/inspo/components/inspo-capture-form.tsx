"use client";

import { ChevronDown, Plus } from "lucide-react";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/utils/cn";

import { createInspoIdea } from "../actions/create-inspo-idea";
import type {
  InspoActionResult,
  InspoCategoryInterface,
  InspoIdeaInputInterface,
} from "../types/inspo";
import { InspoIdeaFields } from "./inspo-idea-fields";

interface InspoCaptureFormProps {
  categories: InspoCategoryInterface[];
}

interface CaptureStateInterface {
  result: InspoActionResult<{ id: number }> | null;
  values: InspoIdeaInputInterface;
  /** Bumped on every save so the fields remount empty. */
  savedCount: number;
}

const EMPTY_VALUES: InspoIdeaInputInterface = {
  title: "",
  description: null,
  categoryId: null,
};

const INITIAL_STATE: CaptureStateInterface = {
  result: null,
  values: EMPTY_VALUES,
  savedCount: 0,
};

function readSubmittedValues(formData: FormData): InspoIdeaInputInterface {
  const categoryId = Number(formData.get("categoryId") ?? "");

  return {
    title: String(formData.get("title") ?? ""),
    description:
      formData.get("description") === null
        ? null
        : String(formData.get("description")),
    categoryId:
      Number.isInteger(categoryId) && categoryId > 0 ? categoryId : null,
  };
}

async function submitIdea(
  previous: CaptureStateInterface,
  formData: FormData,
): Promise<CaptureStateInterface> {
  const result = await createInspoIdea(formData);

  if (result.ok) {
    toast.success("Idea saved");

    return {
      result,
      values: EMPTY_VALUES,
      savedCount: previous.savedCount + 1,
    };
  }

  if (result.error.code !== "INVALID_INSPO_IDEA_INPUT") {
    toast.error(result.error.message);
  }

  // React resets the form to its default values after the action, so a rejected
  // submit carries what the user typed back in as the new default.
  return {
    result,
    values: readSubmittedValues(formData),
    savedCount: previous.savedCount,
  };
}

/** Quick capture: a title is enough; notes and a category are one click away. */
function InspoCaptureForm({ categories }: InspoCaptureFormProps): ReactElement {
  const [state, formAction] = useActionState(submitIdea, INITIAL_STATE);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const fieldErrors =
    state.result !== null && !state.result.ok
      ? state.result.error.fieldErrors
      : {};

  // Ideas tend to come in bursts, so the title is ready for the next one.
  useEffect(() => {
    if (state.savedCount > 0) {
      titleRef.current?.focus();
    }
  }, [state.savedCount]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      data-testid="inspo-capture-form"
    >
      <InspoIdeaFields
        key={state.savedCount}
        idPrefix="inspo-capture"
        categories={categories}
        defaults={state.values}
        fieldErrors={fieldErrors}
        isDetailsVisible={isDetailsVisible}
        titleRef={titleRef}
      />
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={isDetailsVisible}
          onClick={() => setIsDetailsVisible((isVisible) => !isVisible)}
          data-testid="inspo-capture-details-toggle"
        >
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-200",
              isDetailsVisible && "rotate-180",
            )}
            aria-hidden
          />
          {isDetailsVisible ? "Fewer details" : "Add notes & category"}
        </Button>
        <SubmitButton data-testid="inspo-capture-save">
          <Plus className="size-4" aria-hidden />
          Save idea
        </SubmitButton>
      </div>
    </form>
  );
}

export { InspoCaptureForm };
