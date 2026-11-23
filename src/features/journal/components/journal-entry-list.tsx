"use client";

import { BookOpen, PenLine, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { buttonVariants } from "@/components/ui/button";

import { useDecryptedPreviews } from "../hooks/use-decrypted-previews";
import type { EncryptedJournalEntryInterface } from "../types/journal";
import { formatEntryDay, formatEntryTime } from "../utils/journal-date";
import { JournalSourceQuote } from "./journal-source-quote";

interface JournalEntryListProps {
  entries: EncryptedJournalEntryInterface[];
}

function JournalEntryList({ entries }: JournalEntryListProps): ReactElement {
  const items = useDecryptedPreviews(entries);

  if (entries.length === 0) {
    return <JournalEmptyState />;
  }

  if (items === null) {
    return <JournalEntryListSkeleton count={entries.length} />;
  }

  return (
    <ul
      className="flex flex-col gap-3"
      aria-label="Journal entries"
      data-testid="journal-entry-list"
    >
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/journal/${item.id}`}
            className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-150 hover:border-slate-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-99"
            data-testid="journal-entry"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-slate-900">
                {formatEntryDay(item.createdAt)}
              </span>
              <span className="shrink-0 text-xs text-slate-400">
                {formatEntryTime(item.createdAt)}
              </span>
            </div>
            {item.preview?.source ? (
              <JournalSourceQuote source={item.preview.source} isCompact />
            ) : null}
            {item.preview === null ? (
              <p className="text-sm text-red-600">
                This entry couldn&apos;t be decrypted.
              </p>
            ) : (
              <p className="line-clamp-3 text-slate-700">
                {item.preview.excerpt === "" ? (
                  <span className="text-slate-400 italic">
                    Nothing written yet
                  </span>
                ) : (
                  item.preview.excerpt
                )}
              </p>
            )}
            {item.preview === null || item.preview.wordCount === 0 ? null : (
              <span className="text-xs text-slate-400">
                {item.preview.wordCount}{" "}
                {item.preview.wordCount === 1 ? "word" : "words"}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function JournalEmptyState(): ReactElement {
  return (
    <div
      className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-slate-300 px-6 py-12 text-center"
      data-testid="journal-empty"
    >
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <BookOpen className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-display text-xl text-slate-900">
          Your journal is empty
        </p>
        <p className="max-w-sm text-slate-500">
          Write freely, or pick a prompt or an Inspo idea and choose
          &ldquo;Write about this&rdquo;.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Link
          href="/journal/new"
          className={buttonVariants({ variant: "primary" })}
        >
          <PenLine className="size-4" aria-hidden />
          Write an entry
        </Link>
        <Link
          href="/prompts"
          className={buttonVariants({ variant: "outline" })}
        >
          <Sparkles className="size-4" aria-hidden />
          Find a prompt
        </Link>
      </div>
    </div>
  );
}

interface JournalEntryListSkeletonProps {
  count: number;
}

/** Up to three placeholder cards, the size of real ones. */
function JournalEntryListSkeleton({
  count,
}: JournalEntryListSkeletonProps): ReactElement {
  return (
    <div
      className="flex flex-col gap-3"
      aria-busy
      aria-label="Decrypting entries"
    >
      {Array.from({ length: Math.min(count, 3) }, (_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export { JournalEntryList, JournalEntryListSkeleton };
