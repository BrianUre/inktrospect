import { argon2id } from "hash-wasm";

import type { Result } from "@/types/result";

import type { DecryptionFailedError } from "../types/errors";
import type {
  Argon2ParamsInterface,
  JournalKeySlotInterface,
  NewJournalKeySlotInterface,
} from "../types/journal";
import { importAesKey } from "./aes-gcm";
import { base64ToBytes, bytesToBase64, randomBytes } from "./encoding";
import { openJournalKey, sealJournalKey } from "./journal-key";

/**
 * Argon2id with 64 MiB and 3 passes: around a second in a browser, and slow and
 * memory-hungry for anyone trying to guess passphrases against a stolen slot.
 */
const DEFAULT_ARGON2_PARAMS: Argon2ParamsInterface = {
  memorySize: 65536,
  iterations: 3,
  parallelism: 1,
};

const SALT_LENGTH = 16;

interface DeriveOptions {
  passphrase: string;
  salt: Uint8Array<ArrayBuffer>;
  params: Argon2ParamsInterface;
}

async function derivePassphraseKey({
  passphrase,
  salt,
  params,
}: DeriveOptions): Promise<CryptoKey> {
  const hash = await argon2id({
    // The same passphrase typed on another device may arrive in a different Unicode form.
    password: passphrase.normalize("NFC"),
    salt,
    memorySize: params.memorySize,
    iterations: params.iterations,
    parallelism: params.parallelism,
    hashLength: 32,
    outputType: "binary",
  });

  return importAesKey(new Uint8Array(hash));
}

interface CreatePassphraseSlotOptions {
  journalKeyBytes: Uint8Array<ArrayBuffer>;
  userId: string;
  passphrase: string;
  /** Lower costs are for tests only. */
  params?: Argon2ParamsInterface;
}

async function createPassphraseSlot({
  journalKeyBytes,
  userId,
  passphrase,
  params = DEFAULT_ARGON2_PARAMS,
}: CreatePassphraseSlotOptions): Promise<NewJournalKeySlotInterface> {
  const salt = randomBytes(SALT_LENGTH);
  const wrappingKey = await derivePassphraseKey({ passphrase, salt, params });
  const sealed = await sealJournalKey({
    journalKeyBytes,
    wrappingKey,
    userId,
    kind: "passphrase",
  });

  return {
    kind: "passphrase",
    wrappedKey: sealed.ciphertext,
    iv: sealed.iv,
    salt: bytesToBase64(salt),
    kdfParams: params,
    credentialId: null,
    label: null,
  };
}

interface UnlockWithPassphraseOptions {
  slot: Pick<
    JournalKeySlotInterface,
    "wrappedKey" | "iv" | "salt" | "kdfParams"
  >;
  userId: string;
  passphrase: string;
}

async function unlockWithPassphrase({
  slot,
  userId,
  passphrase,
}: UnlockWithPassphraseOptions): Promise<
  Result<Uint8Array<ArrayBuffer>, DecryptionFailedError>
> {
  const wrappingKey = await derivePassphraseKey({
    passphrase,
    salt: base64ToBytes(slot.salt),
    params: slot.kdfParams ?? DEFAULT_ARGON2_PARAMS,
  });

  return openJournalKey({
    wrappedKey: slot.wrappedKey,
    iv: slot.iv,
    wrappingKey,
    userId,
    kind: "passphrase",
  });
}

export { createPassphraseSlot, DEFAULT_ARGON2_PARAMS, unlockWithPassphrase };
