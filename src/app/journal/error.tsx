"use client";

import { RotateCcw } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";

interface JournalErrorProps {
  error: unknown;
  retry: () => void;
}

// Server error messages are redacted in production, so the copy here is fixed.
export default function JournalError({
  retry,
}: JournalErrorProps): ReactElement {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-display text-2xl text-slate-800">
        We couldn&apos;t load your journal
      </p>
      <p className="max-w-md text-slate-500">
        Please check your connection and try again. Your entries are safe.
      </p>
      <Button variant="outline" onClick={retry}>
        <RotateCcw className="size-4" aria-hidden />
        Try again
      </Button>
    </main>
  );
}
