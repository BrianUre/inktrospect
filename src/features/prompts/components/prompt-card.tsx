import type { LucideIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import type { PromptInterface } from "../types/prompt";

interface PromptBadgeProps {
  icon: LucideIcon;
  children: ReactNode;
  testId?: string;
}

/** A small pill above the prompt saying what kind of prompt this is. */
function PromptBadge({
  icon: Icon,
  children,
  testId,
}: PromptBadgeProps): ReactElement {
  return (
    <span
      className="inline-flex max-w-full items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-xs font-medium tracking-wide text-slate-600 uppercase shadow-sm"
      data-testid={testId}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{children}</span>
    </span>
  );
}

interface PromptCardProps {
  prompt: PromptInterface;
  /** Shown above the prompt, e.g. "Prompt of the day". */
  badge?: ReactNode;
  /** Shown below the prompt, e.g. the community controls. */
  children?: ReactNode;
}

function PromptCard({
  prompt,
  badge,
  children,
}: PromptCardProps): ReactElement {
  return (
    <article
      className="flex flex-col items-center gap-6 text-center"
      data-testid="prompt-card"
      data-prompt-id={prompt.id}
    >
      {badge}

      <p className="font-display text-2xl leading-snug text-balance break-words text-slate-900 md:text-4xl">
        {prompt.content}
      </p>

      {/* Tags are hidden for now. When they return they go here as chips, stopping pointerdown
          propagation so a tap on a chip doesn't start dragging the card. */}

      {children}
    </article>
  );
}

export { PromptBadge, PromptCard };
