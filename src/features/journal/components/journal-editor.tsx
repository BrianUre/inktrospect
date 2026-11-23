"use client";

import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type { ReactElement } from "react";

import { cn } from "@/utils/cn";

import type { JournalDocument } from "../types/journal";
import { JournalEditorToolbar } from "./journal-editor-toolbar";

/**
 * Tiptap renders plain HTML into a contenteditable, so the typography is
 * styled from the container. The last group shows the placeholder Tiptap
 * puts in `data-placeholder` on the empty first paragraph.
 */
const CONTENT_CLASS_NAME = cn(
  "min-h-80 text-base leading-7 text-slate-800 focus:outline-none md:text-lg md:leading-8",
  "[&_p]:my-3",
  "[&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-slate-900",
  "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900",
  "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li_p]:my-1",
  "[&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600 [&_blockquote]:italic",
  "[&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:text-sm",
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-900 [&_pre]:p-4 [&_pre]:text-slate-100 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_hr]:my-8 [&_hr]:border-slate-200",
  "[&_a]:text-slate-900 [&_a]:underline [&_a]:underline-offset-2",
  "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-slate-400 [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
);

interface JournalEditorProps {
  initialDocument: JournalDocument | null;
  onChange: (document: JournalDocument) => void;
}

/** The rich text editor. Its content is only ever plaintext in this tab; saving encrypts it. */
function JournalEditor({
  initialDocument,
  onChange,
}: JournalEditorProps): ReactElement {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: initialDocument,
    // Decryption already happens in the browser; rendering on the server would only mismatch.
    immediatelyRender: false,
    // The toolbar subscribes to the state it needs; the rest shouldn't re-render per keystroke.
    shouldRerenderOnTransaction: false,
    autofocus: initialDocument === null ? "start" : false,
    editorProps: {
      attributes: {
        class: CONTENT_CLASS_NAME,
        "aria-label": "Journal entry",
        "aria-multiline": "true",
        role: "textbox",
        "data-testid": "journal-editor",
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getJSON()),
  });

  if (editor === null) {
    return <JournalEditorSkeleton />;
  }

  return (
    <div className="flex flex-col gap-4">
      <JournalEditorToolbar
        editor={editor}
        className="sticky top-0 z-10 -mx-2 border-b border-slate-100 bg-white/90 px-2 py-2 backdrop-blur"
      />
      <EditorContent editor={editor} />
    </div>
  );
}

function JournalEditorSkeleton(): ReactElement {
  return (
    <div className="flex flex-col gap-4" aria-busy aria-label="Loading editor">
      <div className="h-13 border-b border-slate-100" />
      <div className="flex min-h-80 flex-col gap-3">
        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="h-5 w-1/2 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}

export { JournalEditor, JournalEditorSkeleton };
