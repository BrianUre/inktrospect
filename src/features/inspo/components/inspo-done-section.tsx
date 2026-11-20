"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode, type ReactElement } from "react";

import { cn } from "@/utils/cn";

interface InspoDoneSectionProps {
  count: number;
  children: ReactNode;
}

/** Done ideas stay out of the way until asked for. */
function InspoDoneSection({
  count,
  children,
}: InspoDoneSectionProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <section className="flex flex-col gap-3" data-testid="inspo-done-section">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className="flex cursor-pointer items-center gap-2 self-start rounded-full px-2 py-1 text-sm font-medium text-slate-500 transition duration-150 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
        data-testid="inspo-done-toggle"
      >
        <ChevronDown
          className={cn(
            "size-4 transition-transform duration-200",
            !isOpen && "-rotate-90",
          )}
          aria-hidden
        />
        Done
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
          {count}
        </span>
      </button>
      <div id={panelId} hidden={!isOpen}>
        {children}
      </div>
    </section>
  );
}

export { InspoDoneSection };
