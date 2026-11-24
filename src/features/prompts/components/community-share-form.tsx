"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import {
  type FormEvent,
  type ReactElement,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils/cn";

import { submitCommunityPrompt } from "../actions/submit-community-prompt";
import type { CommunityFieldErrorCode } from "../types/errors";
import type {
  CategoryInterface,
  CommunityViewerInterface,
  Language,
} from "../types/prompt";
import type { CommunityCopyInterface } from "../utils/community-copy";
import {
  COMMUNITY_PROMPT_MAX_LENGTH,
  normalizePromptContent,
} from "../utils/community-prompt-input";
import { LANGUAGE_LABELS, LANGUAGES } from "../utils/language";

interface CommunityShareFormProps {
  /** The language the page is read in, which the prompt most likely is too. */
  language: Language;
  categories: CategoryInterface[];
  defaultCategoryId: number | null;
  viewer: CommunityViewerInterface;
  copy: CommunityCopyInterface;
  onShared: (language: Language) => void;
  onCancel: () => void;
}

const FIELD_CLASS_NAME =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm transition duration-150 focus-visible:border-slate-400 focus-visible:ring-2 focus-visible:ring-slate-200 focus-visible:outline-none";

function CommunityShareForm({
  language,
  categories,
  defaultCategoryId,
  viewer,
  copy,
  onShared,
  onCancel,
}: CommunityShareFormProps): ReactElement {
  const id = useId();
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<string, CommunityFieldErrorCode>>
  >({});
  const [isPending, startTransition] = useTransition();
  const contentLength = normalizePromptContent(content).length;

  useEffect(() => {
    contentRef.current?.focus();
  }, []);

  // Submitted by hand rather than as a form action, so a rejected prompt stays
  // in the fields instead of being reset away.
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await submitCommunityPrompt(formData);

      if (result.ok) {
        onShared(result.value.language);
        return;
      }

      setFieldErrors(result.error.fieldErrors);

      if (result.error.code !== "INVALID_COMMUNITY_PROMPT_INPUT") {
        toast.error(copy.actionErrors[result.error.code]);
      }
    });
  }

  function fieldError(field: string): string | null {
    const code = fieldErrors[field];

    return code === undefined ? null : copy.fieldErrors[code];
  }

  const contentError = fieldError("content");
  const categoryError = fieldError("categoryId");
  const languageError = fieldError("language");

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      noValidate
      data-testid="community-share-form"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-content`}>{copy.promptLabel}</Label>
        <Textarea
          ref={contentRef}
          id={`${id}-content`}
          name="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder={copy.promptPlaceholder}
          rows={3}
          className="font-display text-lg md:text-xl"
          aria-invalid={contentError !== null}
          aria-describedby={`${id}-content-hint`}
          data-testid="community-share-content"
        />
        <div
          id={`${id}-content-hint`}
          className="flex items-start justify-between gap-4 text-xs"
        >
          <span className="text-red-600" data-testid="community-share-error">
            {contentError}
          </span>
          <span
            className={cn(
              "shrink-0 tabular-nums",
              contentLength > COMMUNITY_PROMPT_MAX_LENGTH
                ? "text-red-600"
                : "text-slate-400",
            )}
          >
            {copy.characterCount(contentLength)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span
          id={`${id}-category`}
          className="text-sm font-medium text-slate-700"
        >
          {copy.category}
        </span>
        <input type="hidden" name="categoryId" value={categoryId ?? ""} />
        <div
          role="group"
          aria-labelledby={`${id}-category`}
          className="flex flex-wrap gap-2"
        >
          {categories.map((category) => (
            <Chip
              key={category.id}
              isSelected={category.id === categoryId}
              onClick={() => setCategoryId(category.id)}
              data-testid="community-share-category"
            >
              {category.name}
            </Chip>
          ))}
        </div>
        {categoryError === null ? null : (
          <span
            className="text-xs text-red-600"
            data-testid="community-share-category-error"
          >
            {categoryError}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:max-w-56">
        <Label htmlFor={`${id}-language`}>{copy.writtenIn}</Label>
        <select
          id={`${id}-language`}
          name="language"
          defaultValue={language}
          className={FIELD_CLASS_NAME}
          aria-invalid={languageError !== null}
          data-testid="community-share-language"
        >
          {LANGUAGES.map((option) => (
            <option key={option} value={option}>
              {LANGUAGE_LABELS[option]}
            </option>
          ))}
        </select>
        {languageError === null ? null : (
          <span className="text-xs text-red-600">{languageError}</span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            name="isAnonymous"
            checked={isAnonymous}
            onChange={(event) => setIsAnonymous(event.target.checked)}
            className="size-4 cursor-pointer rounded border-slate-300 accent-slate-900"
            data-testid="community-share-anonymous"
          />
          {copy.postAnonymously}
        </label>
        <p
          className="pl-6 text-xs text-slate-500"
          data-testid="community-share-credit"
        >
          {isAnonymous ? copy.anonymousHint : null}
          {!isAnonymous && viewer.displayName !== null
            ? copy.creditedAs(viewer.displayName)
            : null}
          {!isAnonymous && viewer.displayName === null
            ? copy.creditedWithoutName
            : null}{" "}
          {isAnonymous ? null : (
            <Link
              href="/profile"
              className="underline underline-offset-2 hover:text-slate-900"
            >
              {copy.changeName}
            </Link>
          )}
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={isPending}>
          {copy.cancel}
        </Button>
        <Button
          type="submit"
          isLoading={isPending}
          data-testid="community-share-submit"
        >
          {isPending ? null : <Send className="size-4" aria-hidden />}
          {copy.share}
        </Button>
      </div>
    </form>
  );
}

export { CommunityShareForm };
