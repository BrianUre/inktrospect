import type {
  EncryptedJournalEntryWriteInterface,
  JournalEntryWriteInterface,
  JournalKeySlotInterface,
  NewJournalKeySlotInterface,
  StoredJournalEntryInterface,
  StoredJournalEntryWithBodyInterface,
} from "@/features/journal/types/journal";
import {
  parseJournalEntryBodyValue,
  parseJournalEntryPreviewValue,
} from "@/features/journal/utils/journal-entry-payload";
import { parseArgon2Params } from "@/features/journal/utils/journal-input";
import type { TablesInsert } from "@/types/database";
import { err, ok, type Result } from "@/types/result";

import { DataAccessError, toDataAccessError } from "./data-access-error";
import type { DatabaseClient } from "./database-client";
import {
  toJournalEntryColumns,
  toStoredEntryPart,
} from "./journal-entry-columns";

/**
 * A slot as `journal_keys` columns. Called by `createVault` and `addKey`.
 * @param slot The validated slot.
 * @returns The insert's columns; `user_id` defaults to the caller.
 */
function toKeySlotColumns(
  slot: NewJournalKeySlotInterface,
): TablesInsert<"journal_keys"> {
  return {
    kind: slot.kind,
    wrapped_key: slot.wrappedKey,
    iv: slot.iv,
    salt: slot.salt,
    kdf_params: slot.kdfParams === null ? null : { ...slot.kdfParams },
    credential_id: slot.credentialId,
    label: slot.label,
  };
}

/**
 * The journal: `journal_keys` (the journal key, wrapped once per unlock
 * method) and `journal_entries` (each plain or ciphertext). RLS limits every
 * read and write to the caller's own rows, so a row that isn't theirs reads as
 * `not-found`. Nothing here decrypts: ciphertext goes in and out as stored.
 */
class JournalStore {
  /**
   * Built by `createDataAccess`.
   * @param client The request's (or the browser's) database client.
   */
  constructor(private readonly client: DatabaseClient) {}

  /**
   * A user's ways to unlock their journal, oldest first. Empty while the
   * journal is standard. Called by the journal boards.
   * @param userId The signed-in user. RLS already limits rows to them; the
   *   filter states the intent.
   */
  async findKeysOf(
    userId: string,
  ): Promise<Result<JournalKeySlotInterface[], DataAccessError>> {
    const { data, error } = await this.client
      .from("journal_keys")
      .select(
        "id, kind, wrapped_key, iv, salt, kdf_params, credential_id, label, created_at",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(
      data.map((row) => ({
        id: row.id,
        kind: row.kind,
        wrappedKey: row.wrapped_key,
        iv: row.iv,
        salt: row.salt,
        kdfParams: parseArgon2Params(row.kdf_params),
        credentialId: row.credential_id,
        label: row.label,
        createdAt: row.created_at,
      })),
    );
  }

  /**
   * Whether `vaultId` is still the caller's recovery slot. A page that loaded
   * before the journal was reset elsewhere holds the old journal key; its key
   * changes and encrypted writes must be refused. Called by the journal
   * Server Actions before those writes.
   * @param vaultId The recovery slot id the page's key belongs to.
   * @returns `false` when the slot is gone, and also when the lookup fails,
   *   which refuses the write rather than risk it.
   */
  async isCurrentVault(vaultId: string): Promise<boolean> {
    const { data } = await this.client
      .from("journal_keys")
      .select("id")
      .eq("id", vaultId)
      .eq("kind", "recovery")
      .maybeSingle();

    return data !== null;
  }

  /**
   * Saves a new journal's first slots in one statement, so all are saved or
   * none is. The recovery slot must come first: the insert trigger refuses
   * other kinds without one. Called by the `createJournalVault` Server Action.
   * @param slots The validated slots, recovery slot first.
   * @returns The recovery slot's id (the vault id); `already-exists` when the
   *   user already has a recovery key.
   */
  async createVault(
    slots: NewJournalKeySlotInterface[],
  ): Promise<Result<string, DataAccessError>> {
    const { data, error } = await this.client
      .from("journal_keys")
      .insert(slots.map(toKeySlotColumns))
      .select("id, kind");

    if (error) {
      return err(toDataAccessError(error));
    }

    const recoverySlot = data.find((slot) => slot.kind === "recovery");

    if (recoverySlot === undefined) {
      return err(
        new DataAccessError(
          "invalid-data",
          "The insert returned no recovery slot",
        ),
      );
    }

    return ok(recoverySlot.id);
  }

  /**
   * Adds a passkey, or a passphrase when there is none yet. Called by the
   * `addJournalKey` Server Action.
   * @param slot The validated slot.
   * @returns `limit-reached` or `rate-limited` when the database refuses it.
   */
  async addKey(
    slot: NewJournalKeySlotInterface,
  ): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client
      .from("journal_keys")
      .insert(toKeySlotColumns(slot));

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Swaps in a new passphrase or recovery key; the old one stops working at
   * once. A user has at most one slot of each of these kinds. Called by the
   * `replaceJournalKey` Server Action.
   * @param userId The signed-in user, whose slot it is.
   * @param slot The validated replacement.
   * @returns `not-found` when the user has no slot of that kind.
   */
  async replaceKey(
    userId: string,
    slot: NewJournalKeySlotInterface,
  ): Promise<Result<null, DataAccessError>> {
    // Selecting the row back proves one changed.
    const { error } = await this.client
      .from("journal_keys")
      .update({
        wrapped_key: slot.wrappedKey,
        iv: slot.iv,
        salt: slot.salt,
        kdf_params: slot.kdfParams === null ? null : { ...slot.kdfParams },
      })
      .eq("user_id", userId)
      .eq("kind", slot.kind)
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Removes a passkey or the passphrase. RLS refuses the recovery key, which
   * reads as `not-found`. Called by the `deleteJournalKey` Server Action.
   * @param slotId The slot to remove.
   */
  async deleteKey(slotId: string): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client
      .from("journal_keys")
      .delete()
      .eq("id", slotId)
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * A user's entries, newest first, as previews: bodies stay on the server
   * until opened. Called by the journal board.
   * @param userId The signed-in user. RLS already limits rows to them; the
   *   filter lets Postgres use the user index.
   */
  async findEntriesOf(
    userId: string,
  ): Promise<Result<StoredJournalEntryInterface[], DataAccessError>> {
    const { data, error } = await this.client
      .from("journal_entries")
      .select(
        "id, preview, preview_ciphertext, preview_iv, created_at, updated_at",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(
      data.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        preview: toStoredEntryPart(
          {
            plain: row.preview,
            ciphertext: row.preview_ciphertext,
            iv: row.preview_iv,
          },
          parseJournalEntryPreviewValue,
        ),
      })),
    );
  }

  /**
   * One of the caller's entries, with its body. Called by the entry board and,
   * in the browser, while making the journal private.
   * @param entryId The entry to read.
   * @returns The entry, or `null` when it doesn't exist (or isn't theirs).
   */
  async findEntry(
    entryId: string,
  ): Promise<
    Result<StoredJournalEntryWithBodyInterface | null, DataAccessError>
  > {
    const { data, error } = await this.client
      .from("journal_entries")
      .select(
        "id, preview, preview_ciphertext, preview_iv, body, body_ciphertext, body_iv, created_at, updated_at",
      )
      .eq("id", entryId)
      .maybeSingle();

    if (error) {
      return err(toDataAccessError(error));
    }

    if (data === null) {
      return ok(null);
    }

    return ok({
      id: data.id,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      preview: toStoredEntryPart(
        {
          plain: data.preview,
          ciphertext: data.preview_ciphertext,
          iv: data.preview_iv,
        },
        parseJournalEntryPreviewValue,
      ),
      body: toStoredEntryPart(
        {
          plain: data.body,
          ciphertext: data.body_ciphertext,
          iv: data.body_iv,
        },
        parseJournalEntryBodyValue,
      ),
    });
  }

  /**
   * Saves a new entry with the id the browser picked (`user_id` defaults to
   * the caller). When the entry already exists, an earlier save went through
   * but its response was lost, so this version is saved over it. Called by
   * the `createJournalEntry` Server Action.
   * @param write The validated entry, plain or encrypted.
   * @returns When the entry was last updated; `conflict` when the form doesn't
   *   match the journal's mode, `rate-limited` or `limit-reached` when refused.
   */
  async saveNewEntry(
    write: JournalEntryWriteInterface,
  ): Promise<Result<string, DataAccessError>> {
    const columns = toJournalEntryColumns(write);
    const { data, error } = await this.client
      .from("journal_entries")
      .insert({ id: write.id, ...columns })
      .select("updated_at")
      .single();

    if (error) {
      const failure = toDataAccessError(error);

      // RLS only matches the caller's own row, so this can't overwrite someone else's.
      return failure.kind === "already-exists"
        ? this.updateEntry(write)
        : err(failure);
    }

    return ok(data.updated_at);
  }

  /**
   * Replaces an entry's content. In a private journal this also encrypts an
   * entry still stored plain. Called by the `updateJournalEntry` Server Action
   * (autosave) and by `saveNewEntry`.
   * @param write The validated entry, plain or encrypted.
   * @returns When the entry was last updated; `not-found` when no entry of the
   *   caller's has that id, `conflict` when the form doesn't match the mode.
   */
  async updateEntry(
    write: JournalEntryWriteInterface,
  ): Promise<Result<string, DataAccessError>> {
    // Selecting the row back proves one changed.
    const { data, error } = await this.client
      .from("journal_entries")
      .update(toJournalEntryColumns(write))
      .eq("id", write.id)
      .select("updated_at")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data.updated_at);
  }

  /**
   * Replaces a plain entry with its encrypted version, but only if it's still
   * plain: an edit made meanwhile (saved encrypted) wins. Called by the
   * `convertJournalEntry` Server Action while making the journal private.
   * @param write The encrypted version.
   * @returns Whether the entry was replaced.
   */
  async replacePlainEntry(
    write: EncryptedJournalEntryWriteInterface,
  ): Promise<Result<boolean, DataAccessError>> {
    const { data, error } = await this.client
      .from("journal_entries")
      .update(toJournalEntryColumns(write))
      .eq("id", write.id)
      .not("body", "is", null)
      .select("id");

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(data.length > 0);
  }

  /**
   * Deletes an entry. Called by the `deleteJournalEntry` Server Action.
   * @param entryId The entry to delete.
   * @returns `not-found` when no entry of the caller's has that id.
   */
  async deleteEntry(entryId: string): Promise<Result<null, DataAccessError>> {
    // Selecting the row back proves one went.
    const { error } = await this.client
      .from("journal_entries")
      .delete()
      .eq("id", entryId)
      .select("id")
      .single();

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }

  /**
   * Deletes every entry and key of the caller, leaving an empty standard
   * journal. Called by the `resetJournal` Server Action.
   */
  async resetJournal(): Promise<Result<null, DataAccessError>> {
    const { error } = await this.client.rpc("reset_journal");

    if (error) {
      return err(toDataAccessError(error));
    }

    return ok(null);
  }
}

export { JournalStore };
