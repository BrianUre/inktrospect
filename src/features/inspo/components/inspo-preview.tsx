import { Circle, CircleCheck, LogIn } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils/cn";

const SIGN_IN_PATH = "/sign-in?next=%2Finspo";

interface SampleIdeaInterface {
  title: string;
  description: string | null;
  category: string | null;
  isDone: boolean;
}

const SAMPLE_IDEAS: SampleIdeaInterface[] = [
  {
    title: "What Mom said on Sunday",
    description: "She said she's proud of me. Why did that feel so strange?",
    category: "Relationships",
    isDone: false,
  },
  {
    title: "Saying no to the extra project",
    description: null,
    category: "Values",
    isDone: false,
  },
  {
    title: "Ten quiet minutes on the morning walk",
    description: null,
    category: "Present",
    isDone: true,
  },
];

/** What a visitor sees: what Inspo is for, a taste of it, and a way in. */
function InspoPreview(): ReactElement {
  return (
    <div className="flex flex-col gap-8" data-testid="inspo-preview">
      <section className="flex flex-col items-start gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-slate-600">
          The best things to journal about show up mid-week, and they&apos;re
          gone by the time you sit down to write. Inspo keeps them for you: jot
          an idea down in seconds, find it waiting when it&apos;s time to
          journal, and tick it off once you&apos;ve written about it.
        </p>
        <Link
          href={SIGN_IN_PATH}
          className={buttonVariants({ variant: "primary" })}
          data-testid="inspo-preview-sign-in"
        >
          <LogIn className="size-4" aria-hidden />
          Sign in to start your list
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-slate-500">For example</h2>
        <ul className="flex flex-col gap-3" aria-label="Example ideas">
          {SAMPLE_IDEAS.map((idea) => (
            <li
              key={idea.title}
              className={cn(
                "flex items-start gap-3 rounded-2xl border border-slate-200 p-4 shadow-sm",
                idea.isDone ? "bg-slate-50" : "bg-white",
              )}
            >
              {idea.isDone ? (
                <CircleCheck
                  className="size-5 shrink-0 text-emerald-600"
                  aria-label="Done"
                />
              ) : (
                <Circle
                  className="size-5 shrink-0 text-slate-400"
                  aria-hidden
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p
                  className={cn(
                    "font-medium",
                    idea.isDone
                      ? "text-slate-400 line-through"
                      : "text-slate-900",
                  )}
                >
                  {idea.title}
                </p>
                {idea.description === null ? null : (
                  <p className="text-sm text-slate-600">{idea.description}</p>
                )}
                {idea.category === null ? null : (
                  <span className="mt-1 self-start rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                    {idea.category}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export { InspoPreview };
