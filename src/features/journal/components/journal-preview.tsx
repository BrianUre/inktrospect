import { LockKeyhole, LogIn } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { buttonVariants } from "@/components/ui/button";

interface JournalPreviewProps {
  /** Where sign-in should return to. */
  returnPath: string;
}

/** What a visitor sees: what the journal is, why it's private, and a way in. */
function JournalPreview({ returnPath }: JournalPreviewProps): ReactElement {
  const signInHref = `/sign-in?${new URLSearchParams({ next: returnPath }).toString()}`;

  return (
    <section
      className="flex flex-col items-start gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      data-testid="journal-preview"
    >
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-700">
        <LockKeyhole className="size-6" aria-hidden />
      </span>
      <p className="text-slate-600">
        Answer a prompt, write about an Inspo idea, or just write. Your entries
        are encrypted on your device before they&apos;re saved, so only you can
        ever read them. Not us, and not anyone with access to our servers.
      </p>
      <Link
        href={signInHref}
        className={buttonVariants({ variant: "primary" })}
        data-testid="journal-preview-sign-in"
      >
        <LogIn className="size-4" aria-hidden />
        Sign in to start your journal
      </Link>
    </section>
  );
}

export { JournalPreview };
