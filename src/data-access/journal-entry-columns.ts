import type { Json, TablesUpdate } from "@/types/database";
import type { Result } from "@/types/result";

import type {
  JournalEntryWriteInterface,
  StoredEntryPart,
} from "@/features/journal/types/journal";

/** The columns an entry write sets. */
type JournalEntryColumns = Required<
  Pick<
    TablesUpdate<"journal_entries">,
    | "preview"
    | "body"
    | "preview_ciphertext"
    | "preview_iv"
    | "body_ciphertext"
    | "body_iv"
  >
>;

/**
 * Casts a validated payload to the generated `Json` type. Called by
 * `toJournalEntryColumns`. The payload schema has already checked the value is JSON-shaped; the
 * generated `Json` type just can't express a Tiptap document's
 * `Record<string, unknown>`.
 */
function asJson(value: object): Json {
  return value as Json;
}

/**
 * A write as table columns. The other form's columns are cleared, so writing
 * an encrypted version of a plain entry replaces it (the table's
 * `journal_entries_one_form` check allows nothing in between). Called by
 * `JournalStore`'s entry writes.
 * @param write The validated write.
 * @returns Every content column, the other form's set to `null`.
 */
function toJournalEntryColumns(
  write: JournalEntryWriteInterface,
): JournalEntryColumns {
  if (write.form === "plain") {
    return {
      preview: asJson(write.preview),
      body: asJson(write.body),
      preview_ciphertext: null,
      preview_iv: null,
      body_ciphertext: null,
      body_iv: null,
    };
  }

  return {
    preview: null,
    body: null,
    preview_ciphertext: write.previewCiphertext,
    preview_iv: write.previewIv,
    body_ciphertext: write.bodyCiphertext,
    body_iv: write.bodyIv,
  };
}

interface StoredPartColumns {
  plain: Json | null;
  ciphertext: string | null;
  iv: string | null;
}

/**
 * One part of an entry row, in whichever form it's stored. Called by
 * `JournalStore`'s entry reads.
 * @param columns The part's plain JSON, ciphertext and IV columns.
 * @param parse Validates the plain JSON against the part's payload schema.
 * @returns The encrypted part, or the plain part (`null` value when it doesn't match).
 */
function toStoredEntryPart<T>(
  { plain, ciphertext, iv }: StoredPartColumns,
  parse: (raw: unknown) => Result<T, unknown>,
): StoredEntryPart<T> {
  if (ciphertext !== null && iv !== null) {
    return { form: "encrypted", ciphertext, iv };
  }

  const parsed = parse(plain);

  return { form: "plain", value: parsed.ok ? parsed.value : null };
}

export { toJournalEntryColumns, toStoredEntryPart };
