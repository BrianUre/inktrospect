import { err, ok, type Result } from "@/types/result";

import { DecryptionFailedError } from "../types/errors";
import {
  base64ToBytes,
  bytesToBase64,
  randomBytes,
  utf8Encode,
} from "./encoding";

/** GCM's standard nonce size. A fresh random one per encryption; never reused with the same key. */
const IV_LENGTH = 12;

interface SealedInterface {
  /** Base64 ciphertext with the 16-byte authentication tag appended. */
  ciphertext: string;
  /** Base64 nonce. */
  iv: string;
}

interface EncryptOptions {
  key: CryptoKey;
  plaintext: Uint8Array<ArrayBuffer>;
  /**
   * Authenticated but not encrypted: decryption fails unless the same value is given.
   * Binds a ciphertext to where it belongs (user, entry, slot), so it can't be
   * moved to another row and still decrypt.
   */
  associatedData: string;
}

async function encrypt({
  key,
  plaintext,
  associatedData,
}: EncryptOptions): Promise<SealedInterface> {
  const iv = randomBytes(IV_LENGTH);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: utf8Encode(associatedData) },
    key,
    plaintext,
  );

  return {
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    iv: bytesToBase64(iv),
  };
}

interface DecryptOptions extends SealedInterface {
  key: CryptoKey;
  associatedData: string;
}

/** Fails, rather than throws, on a wrong key or tampered data: a wrong passphrase is an expected outcome. */
async function decrypt({
  key,
  ciphertext,
  iv,
  associatedData,
}: DecryptOptions): Promise<
  Result<Uint8Array<ArrayBuffer>, DecryptionFailedError>
> {
  try {
    const plaintext = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: base64ToBytes(iv),
        additionalData: utf8Encode(associatedData),
      },
      key,
      base64ToBytes(ciphertext),
    );

    return ok(new Uint8Array(plaintext));
  } catch {
    return err(new DecryptionFailedError());
  }
}

/** Turns 32 raw bytes into a non-extractable AES-GCM key: usable, but never readable back. */
async function importAesKey(
  bytes: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", bytes, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

interface HkdfOptions {
  /** High-entropy input: a recovery key or a passkey's PRF output. */
  secret: Uint8Array<ArrayBuffer>;
  salt: Uint8Array<ArrayBuffer>;
  /** Separates keys derived for different purposes from the same secret. */
  info: string;
}

/** Derives an AES-GCM wrapping key from a secret that is already random enough not to need a slow KDF. */
async function deriveAesKeyWithHkdf({
  secret,
  salt,
  info,
}: HkdfOptions): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey("raw", secret, "HKDF", false, [
    "deriveKey",
  ]);

  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt, info: utf8Encode(info) },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export { decrypt, deriveAesKeyWithHkdf, encrypt, importAesKey };
export type { SealedInterface };
