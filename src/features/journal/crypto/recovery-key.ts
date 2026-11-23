import type { Result } from "@/types/result";

import type { DecryptionFailedError } from "../types/errors";
import type {
  JournalKeySlotInterface,
  NewJournalKeySlotInterface,
} from "../types/journal";
import { RECOVERY_KEY_BYTE_LENGTH } from "../utils/recovery-key-format";
import { deriveAesKeyWithHkdf } from "./aes-gcm";
import { base64ToBytes, bytesToBase64, randomBytes } from "./encoding";
import { openJournalKey, sealJournalKey } from "./journal-key";

const SALT_LENGTH = 32;

const HKDF_INFO = "inktrospect journal recovery key v1";

/** 160 random bits: far too many to guess, so HKDF is enough and no slow KDF is needed. */
function generateRecoveryKeyBytes(): Uint8Array<ArrayBuffer> {
  return randomBytes(RECOVERY_KEY_BYTE_LENGTH);
}

interface CreateRecoverySlotOptions {
  journalKeyBytes: Uint8Array<ArrayBuffer>;
  userId: string;
  recoveryKeyBytes: Uint8Array<ArrayBuffer>;
}

async function createRecoverySlot({
  journalKeyBytes,
  userId,
  recoveryKeyBytes,
}: CreateRecoverySlotOptions): Promise<NewJournalKeySlotInterface> {
  const salt = randomBytes(SALT_LENGTH);
  const wrappingKey = await deriveAesKeyWithHkdf({
    secret: recoveryKeyBytes,
    salt,
    info: HKDF_INFO,
  });
  const sealed = await sealJournalKey({
    journalKeyBytes,
    wrappingKey,
    userId,
    kind: "recovery",
  });

  return {
    kind: "recovery",
    wrappedKey: sealed.ciphertext,
    iv: sealed.iv,
    salt: bytesToBase64(salt),
    kdfParams: null,
    credentialId: null,
    label: null,
  };
}

interface UnlockWithRecoveryKeyOptions {
  slot: Pick<JournalKeySlotInterface, "wrappedKey" | "iv" | "salt">;
  userId: string;
  recoveryKeyBytes: Uint8Array<ArrayBuffer>;
}

async function unlockWithRecoveryKey({
  slot,
  userId,
  recoveryKeyBytes,
}: UnlockWithRecoveryKeyOptions): Promise<
  Result<Uint8Array<ArrayBuffer>, DecryptionFailedError>
> {
  const wrappingKey = await deriveAesKeyWithHkdf({
    secret: recoveryKeyBytes,
    salt: base64ToBytes(slot.salt),
    info: HKDF_INFO,
  });

  return openJournalKey({
    wrappedKey: slot.wrappedKey,
    iv: slot.iv,
    wrappingKey,
    userId,
    kind: "recovery",
  });
}

export { createRecoverySlot, generateRecoveryKeyBytes, unlockWithRecoveryKey };
