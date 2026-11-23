"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { ReactElement } from "react";

import { cn } from "@/utils/cn";

interface ToolInterface {
  label: string;
  /** Shown in the tooltip, so keyboard users learn the shortcut. */
  shortcut: string;
  icon: LucideIcon;
  isActive: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
}

const FORMAT_TOOLS: ToolInterface[] = [
  {
    label: "Bold",
    shortcut: "Ctrl+B",
    icon: Bold,
    isActive: (editor) => editor.isActive("bold"),
    run: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    label: "Italic",
    shortcut: "Ctrl+I",
    icon: Italic,
    isActive: (editor) => editor.isActive("italic"),
    run: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: "Underline",
    shortcut: "Ctrl+U",
    icon: Underline,
    isActive: (editor) => editor.isActive("underline"),
    run: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    label: "Strikethrough",
    shortcut: "Ctrl+Shift+S",
    icon: Strikethrough,
    isActive: (editor) => editor.isActive("strike"),
    run: (editor) => editor.chain().focus().toggleStrike().run(),
  },
];

const BLOCK_TOOLS: ToolInterface[] = [
  {
    label: "Heading",
    shortcut: "Ctrl+Alt+2",
    icon: Heading2,
    isActive: (editor) => editor.isActive("heading", { level: 2 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Subheading",
    shortcut: "Ctrl+Alt+3",
    icon: Heading3,
    isActive: (editor) => editor.isActive("heading", { level: 3 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: "Bulleted list",
    shortcut: "Ctrl+Shift+8",
    icon: List,
    isActive: (editor) => editor.isActive("bulletList"),
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Numbered list",
    shortcut: "Ctrl+Shift+7",
    icon: ListOrdered,
    isActive: (editor) => editor.isActive("orderedList"),
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Quote",
    shortcut: "Ctrl+Shift+B",
    icon: Quote,
    isActive: (editor) => editor.isActive("blockquote"),
    run: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
];

const TOOL_BUTTON_CLASS_NAME =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition duration-150 hover:bg-slate-900/5 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:bg-slate-900 aria-pressed:text-white";

interface ToolButtonProps {
  label: string;
  icon: LucideIcon;
  isPressed?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
}

function ToolButton({
  label,
  icon: Icon,
  isPressed,
  isDisabled = false,
  onClick,
}: ToolButtonProps): ReactElement {
  return (
    <button
      type="button"
      className={TOOL_BUTTON_CLASS_NAME}
      aria-label={label}
      aria-pressed={isPressed}
      title={label}
      disabled={isDisabled}
      // Keeps the selection in the editor while the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

interface JournalEditorToolbarProps {
  editor: Editor;
  className?: string;
}

function JournalEditorToolbar({
  editor,
  className,
}: JournalEditorToolbarProps): ReactElement {
  // Re-renders the toolbar, not the whole editor, when the selection's formatting changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      active: [...FORMAT_TOOLS, ...BLOCK_TOOLS].map((tool) =>
        tool.isActive(current),
      ),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const renderTools = (
    tools: ToolInterface[],
    offset: number,
  ): ReactElement[] =>
    tools.map((tool, index) => (
      <ToolButton
        key={tool.label}
        label={`${tool.label} (${tool.shortcut})`}
        icon={tool.icon}
        isPressed={state.active[offset + index]}
        onClick={() => tool.run(editor)}
      />
    ));

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className={cn("flex items-center gap-0.5 overflow-x-auto", className)}
      data-testid="journal-editor-toolbar"
    >
      {renderTools(FORMAT_TOOLS, 0)}
      <span className="mx-1 h-5 w-px shrink-0 bg-slate-200" aria-hidden />
      {renderTools(BLOCK_TOOLS, FORMAT_TOOLS.length)}
      <span className="mx-1 h-5 w-px shrink-0 bg-slate-200" aria-hidden />
      <ToolButton
        label="Undo (Ctrl+Z)"
        icon={Undo2}
        isDisabled={!state.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolButton
        label="Redo (Ctrl+Shift+Z)"
        icon={Redo2}
        isDisabled={!state.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      />
    </div>
  );
}

export { JournalEditorToolbar };
