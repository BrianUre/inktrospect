import type { JournalDocument } from "../types/journal";

/** Long enough to recognise an entry in the list, short enough to keep the preview ciphertext small. */
const EXCERPT_MAX_LENGTH = 240;

/** Tiptap nodes that start a new line of text. */
const BLOCK_TYPES = new Set([
  "paragraph",
  "heading",
  "blockquote",
  "listItem",
  "codeBlock",
  "horizontalRule",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function collectText(node: unknown, lines: string[]): void {
  if (!isRecord(node)) {
    return;
  }

  if (node.type === "text" && typeof node.text === "string") {
    lines[lines.length - 1] += node.text;
    return;
  }

  if (node.type === "hardBreak") {
    lines.push("");
    return;
  }

  if (typeof node.type === "string" && BLOCK_TYPES.has(node.type)) {
    lines.push("");
  }

  if (Array.isArray(node.content)) {
    node.content.forEach((child) => collectText(child, lines));
  }
}

/** The document's plain text, one line per block. */
function extractDocumentText(document: JournalDocument): string {
  const lines: string[] = [""];
  collectText(document, lines);

  return lines
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .join("\n");
}

function countWords(text: string): number {
  const words = text.trim().split(/\s+/);

  return words[0] === "" ? 0 : words.length;
}

/** The start of the text on one line, cut at a word boundary. */
function createExcerpt(text: string): string {
  const singleLine = text.replace(/\s+/g, " ").trim();

  if (singleLine.length <= EXCERPT_MAX_LENGTH) {
    return singleLine;
  }

  const cut = singleLine.slice(0, EXCERPT_MAX_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  const wordBoundary =
    lastSpace > EXCERPT_MAX_LENGTH / 2 ? cut.slice(0, lastSpace) : cut;

  return `${wordBoundary}…`;
}

export { countWords, createExcerpt, EXCERPT_MAX_LENGTH, extractDocumentText };
