"use client";

import {
  useState,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import type {
  InspoCategoryInterface,
  InspoIdeaInputInterface,
} from "../types/inspo";
import {
  INSPO_DESCRIPTION_MAX_LENGTH,
  INSPO_TITLE_MAX_LENGTH,
} from "../utils/inspo-idea-input";
import { InspoCategoryPicker } from "./inspo-category-picker";

interface InspoIdeaFieldsProps {
  /** Keeps ids unique when several forms are on the page. */
  idPrefix: string;
  categories: InspoCategoryInterface[];
  defaults: InspoIdeaInputInterface;
  fieldErrors: Partial<Record<string, string>>;
  /** The capture form hides the description and category until asked. */
  isDetailsVisible: boolean;
  titleRef?: Ref<HTMLInputElement>;
}

interface FieldErrorProps {
  id: string;
  message: string | undefined;
}

function FieldError({ id, message }: FieldErrorProps): ReactElement | null {
  if (message === undefined) {
    return null;
  }

  return (
    <p id={id} className="text-sm text-red-600">
      {message}
    </p>
  );
}

// Enter adds a new line in the description, so Cmd/Ctrl+Enter submits instead.
function handleDescriptionKeyDown(
  event: KeyboardEvent<HTMLTextAreaElement>,
): void {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }
}

/** Title, description and category, shared by the capture and edit forms. */
function InspoIdeaFields({
  idPrefix,
  categories,
  defaults,
  fieldErrors,
  isDetailsVisible,
  titleRef,
}: InspoIdeaFieldsProps): ReactElement {
  const [categoryId, setCategoryId] = useState(defaults.categoryId);
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const categoryLabelId = `${idPrefix}-category-label`;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={titleId}>Idea</Label>
        <Input
          ref={titleRef}
          id={titleId}
          name="title"
          defaultValue={defaults.title}
          maxLength={INSPO_TITLE_MAX_LENGTH}
          placeholder="What do you want to write about?"
          autoComplete="off"
          required
          aria-invalid={fieldErrors.title !== undefined}
          aria-describedby={
            fieldErrors.title === undefined ? undefined : `${titleId}-error`
          }
          data-testid={`${idPrefix}-title`}
        />
        <FieldError id={`${titleId}-error`} message={fieldErrors.title} />
      </div>

      {isDetailsVisible ? (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor={descriptionId}>
              Notes{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </Label>
            <Textarea
              id={descriptionId}
              name="description"
              defaultValue={defaults.description ?? ""}
              maxLength={INSPO_DESCRIPTION_MAX_LENGTH}
              placeholder="What sparked it? Anything you don't want to forget."
              onKeyDown={handleDescriptionKeyDown}
              aria-invalid={fieldErrors.description !== undefined}
              aria-describedby={
                fieldErrors.description === undefined
                  ? undefined
                  : `${descriptionId}-error`
              }
              data-testid={`${idPrefix}-description`}
            />
            <FieldError
              id={`${descriptionId}-error`}
              message={fieldErrors.description}
            />
          </div>

          <div className="flex flex-col gap-2">
            <span
              id={categoryLabelId}
              className="text-sm font-medium text-slate-700"
            >
              Category{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </span>
            <InspoCategoryPicker
              categories={categories}
              value={categoryId}
              onChange={setCategoryId}
              labelId={categoryLabelId}
            />
            <FieldError
              id={`${idPrefix}-category-error`}
              message={fieldErrors.categoryId}
            />
          </div>
        </>
      ) : null}
    </>
  );
}

export { InspoIdeaFields };
