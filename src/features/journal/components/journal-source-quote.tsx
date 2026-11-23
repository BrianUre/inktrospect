import { Lightbulb, Sparkles } from "lucide-react";
import type { ReactElement } from "react";

import { cn } from "@/utils/cn";

import type { JournalEntrySource } from "../types/journal";

interface JournalSourceQuoteProps {
  source: JournalEntrySource;
  /** The list shows a one-line version; the editor shows it whole. */
  isCompact?: boolean;
}

/** The prompt or Inspo idea an entry answers. */
function JournalSourceQuote({
  source,
  isCompact = false,
}: JournalSourceQuoteProps): ReactElement {
  const Icon = source.type === "prompt" ? Sparkles : Lightbulb;
  const label = source.type === "prompt" ? "Prompt" : "Inspo";

  return (
    <figure
      className={cn(
        "flex items-start gap-2 text-slate-600",
        isCompact ? "text-sm" : "rounded-2xl bg-slate-50 p-4",
      )}
      data-testid="journal-source"
    >
      <Icon
        className={cn(
          "shrink-0 text-slate-400",
          isCompact ? "mt-0.5 size-4" : "mt-1 size-5",
        )}
        aria-label={label}
      />
      <blockquote
        lang={source.type === "prompt" ? source.language : undefined}
        className={cn(
          isCompact
            ? "line-clamp-1"
            : "font-display text-lg leading-snug text-slate-800 md:text-xl",
        )}
      >
        {source.text}
      </blockquote>
    </figure>
  );
}

export { JournalSourceQuote };
