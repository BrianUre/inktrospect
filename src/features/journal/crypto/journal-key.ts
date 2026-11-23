import type { Result } from "@/types/result";

import type { DecryptionFailedError } from "../types/errors";
import type { JournalKeyKind } from "../types/journal";
import { decrypt, encrypt, type SealedInterface } from "./aes-gcm";
import { randomBytes } from "./encoding";

/** AES-256. */
const JOURNAL_KEY_LENGTH = 32;

/** The key every entry is encrypted with. Made once, in the browser, when the journal is set up. */
function generateJournalKeyBytes(): Uint8Array<ArrayBuffer> {
  return randomBytes(JOURNAL_KEY_LENGTH);
}

interface SlotBindingInterface {
  userId: string;
  kind: JournalKeyKind;
}

/** A wrapped key only opens for the user and the kind of slot it was made for. */
function slotAssociatedData({ userId, kind }: SlotBindingInterface): string {
  return `inktrospect:journal-key:v1:${userId}:${kind}`;
}

interface SealJournalKeyOptions extends SlotBindingInterface {
  journalKeyBytes: Uint8Array<ArrayBuffer>;
  wrappingKey: CryptoKey;
}

async function sealJournalKey({
  journalKeyBytes,
  wrappingKey,
  userId,
  kind,
}: SealJournalKeyOptions): Promise<SealedInterface> {
  return encrypt({
    key: wrappingKey,
    plaintext: journalKeyBytes,
    associatedData: slotAssociatedData({ userId, kind }),
  });
}

interface OpenJournalKeyOptions extends SlotBindingInterface {
  wrappedKey: string;
  iv: string;
  wrappingKey: CryptoKey;
}

/** The raw journal key, or a failure when the wrapping key is wrong. */
async function openJournalKey({
  wrappedKey,
  iv,
  wrappingKey,
  userId,
  kind,
}: OpenJournalKeyOptions): Promise<
  Result<Uint8Array<ArrayBuffer>, DecryptionFailedError>
> {
  return decrypt({
    key: wrappingKey,
    ciphertext: wrappedKey,
    iv,
    associatedData: slotAssociatedData({ userId, kind }),
  });
}

export { generateJournalKeyBytes, openJournalKey, sealJournalKey };
