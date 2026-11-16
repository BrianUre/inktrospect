"use client";

import { RotateCcw } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";

interface PromptsErrorProps {
  error: unknown;
  retry: () => void;
}

// Server error messages are redacted in production, so the copy here is fixed.
export default function PromptsError({
  retry,
}: PromptsErrorProps): ReactElement {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-display text-2xl text-slate-800">
        We couldn&apos;t load prompts
      </p>
      <p className="max-w-md text-slate-500">
        Please check your connection and try again.
      </p>
      <Button variant="outline" onClick={retry}>
        <RotateCcw className="size-4" aria-hidden />
        Try again
      </Button>
    </main>
  );
}
