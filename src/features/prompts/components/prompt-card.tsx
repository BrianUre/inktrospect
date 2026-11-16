import { Sparkles } from "lucide-react";
import type { ReactElement } from "react";

import { Chip } from "@/components/ui/chip";

import type { PromptInterface } from "../types/prompt";

interface PromptCardProps {
  prompt: PromptInterface;
  isDailyPrompt: boolean;
  dailyPromptLabel: string;
  selectedTagId: number | null;
  onTagSelect: (tagId: number) => void;
}

function PromptCard({
  prompt,
  isDailyPrompt,
  dailyPromptLabel,
  selectedTagId,
  onTagSelect,
}: PromptCardProps): ReactElement {
  return (
    <article
      className="flex flex-col items-center gap-6 text-center"
      data-testid="prompt-card"
    >
      {isDailyPrompt ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-xs font-medium tracking-wide text-slate-600 uppercase shadow-sm">
          <Sparkles className="size-4" aria-hidden />
          {dailyPromptLabel}
        </span>
      ) : null}

      <p className="font-display text-2xl leading-snug text-balance text-slate-900 md:text-4xl">
        {prompt.content}
      </p>

      <span className="text-sm text-slate-500">{prompt.category.name}</span>

      {prompt.tags.length > 0 ? (
        <ul className="flex flex-wrap justify-center gap-2">
          {prompt.tags.map((tag) => (
            <li key={tag.id}>
              <Chip
                isSelected={selectedTagId === tag.id}
                onClick={() => onTagSelect(tag.id)}
                // Dragging the card shouldn't start from a tag tap.
                onPointerDownCapture={(event) => event.stopPropagation()}
              >
                #{tag.name}
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export { PromptCard };
