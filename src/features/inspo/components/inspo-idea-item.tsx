"use client";

import {
  Circle,
  CircleCheck,
  Ellipsis,
  Pencil,
  PenLine,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/utils/cn";

import type {
  InspoCategoryInterface,
  InspoIdeaInterface,
} from "../types/inspo";
import { InspoDeleteDialog } from "./inspo-delete-dialog";
import { InspoEditForm } from "./inspo-edit-form";

interface InspoIdeaItemProps {
  idea: InspoIdeaInterface;
  category: InspoCategoryInterface | null;
  categories: InspoCategoryInterface[];
  onToggleDone: (idea: InspoIdeaInterface) => void;
  onDelete: (idea: InspoIdeaInterface) => void;
}

const MENU_ITEM_CLASS_NAME =
  "cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-slate-700 [&_svg]:text-slate-500";

function InspoIdeaItem({
  idea,
  category,
  categories,
  onToggleDone,
  onDelete,
}: InspoIdeaItemProps): ReactElement {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const isDone = idea.completedAt !== null;
  const toggleLabel = isDone ? "Move back to the backlog" : "Mark as done";

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm">
        <InspoEditForm
          idea={idea}
          categories={categories}
          onClose={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-slate-200 p-4 shadow-sm transition-colors duration-150",
        isDone ? "bg-slate-50" : "bg-white",
      )}
      data-testid="inspo-idea"
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={isDone}
        aria-label={`${toggleLabel}: ${idea.title}`}
        title={toggleLabel}
        onClick={() => onToggleDone(idea)}
        className="-m-1 shrink-0 cursor-pointer rounded-full p-1 text-slate-400 transition duration-150 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-90"
        data-testid="inspo-idea-toggle"
      >
        {isDone ? (
          <CircleCheck className="size-5 text-emerald-600" aria-hidden />
        ) : (
          <Circle className="size-5" aria-hidden />
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p
          className={cn(
            "font-medium break-words",
            isDone ? "text-slate-400 line-through" : "text-slate-900",
          )}
        >
          {idea.title}
        </p>
        {idea.description === null ? null : (
          <p
            className={cn(
              "text-sm break-words whitespace-pre-line",
              isDone ? "text-slate-400" : "text-slate-600",
            )}
          >
            {idea.description}
          </p>
        )}
        {category === null ? null : (
          <span className="mt-1 self-start rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
            {category.name}
          </span>
        )}
      </div>

      {/* Not modal, so focus and pointer events return cleanly when the delete dialog opens from it. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`More actions for ${idea.title}`}
            title="More actions"
            className="-my-1 shrink-0"
            data-testid="inspo-idea-menu"
          >
            <Ellipsis className="size-4" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={4}
          className="w-48 rounded-2xl border border-slate-200 p-1.5 shadow-xl ring-0"
        >
          <DropdownMenuItem asChild className={MENU_ITEM_CLASS_NAME}>
            <Link
              // The fragment never reaches the server, so it can't tell which idea an entry answers.
              href={`/journal/new#${new URLSearchParams({
                inspo: String(idea.id),
                text: idea.title,
              }).toString()}`}
              data-testid="inspo-idea-write"
            >
              <PenLine aria-hidden />
              Write about this
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            className={MENU_ITEM_CLASS_NAME}
            onSelect={() => setIsEditing(true)}
            data-testid="inspo-idea-edit"
          >
            <Pencil aria-hidden />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className={cn(
              MENU_ITEM_CLASS_NAME,
              "text-red-600 [&_svg]:text-red-500",
            )}
            onSelect={() => setIsDeleteOpen(true)}
            data-testid="inspo-idea-delete"
          >
            <Trash2 aria-hidden />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <InspoDeleteDialog
        ideaTitle={idea.title}
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={() => onDelete(idea)}
      />
    </div>
  );
}

export { InspoIdeaItem };
