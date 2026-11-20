"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ReactElement } from "react";

import { listItem } from "@/lib/animations/variants";

import type {
  InspoCategoryInterface,
  InspoIdeaInterface,
} from "../types/inspo";
import { InspoIdeaItem } from "./inspo-idea-item";

interface InspoIdeaListProps {
  ideas: InspoIdeaInterface[];
  categories: InspoCategoryInterface[];
  onToggleDone: (idea: InspoIdeaInterface) => void;
  onDelete: (idea: InspoIdeaInterface) => void;
  label: string;
  testId: string;
}

function InspoIdeaList({
  ideas,
  categories,
  onToggleDone,
  onDelete,
  label,
  testId,
}: InspoIdeaListProps): ReactElement {
  const shouldReduceMotion = useReducedMotion();

  return (
    <ul aria-label={label} className="flex flex-col gap-3" data-testid={testId}>
      {/* `initial={false}`: rows only animate when they change, never on first paint. */}
      <AnimatePresence initial={false} mode="popLayout">
        {ideas.map((idea) => (
          <motion.li
            key={idea.id}
            layout={shouldReduceMotion ? false : "position"}
            variants={shouldReduceMotion ? undefined : listItem}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <InspoIdeaItem
              idea={idea}
              category={
                categories.find(
                  (category) => category.id === idea.categoryId,
                ) ?? null
              }
              categories={categories}
              onToggleDone={onToggleDone}
              onDelete={onDelete}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export { InspoIdeaList };
