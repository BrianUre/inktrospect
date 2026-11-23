import { err, ok, type Result } from "@/types/result";

import { InvalidRecoveryKeyError } from "../types/errors";

/** 160 bits: exactly 32 base32 characters, shown as 8 groups of 4. */
const RECOVERY_KEY_BYTE_LENGTH = 20;

const RECOVERY_KEY_LENGTH = 32;

const GROUP_SIZE = 4;

/** Crockford's base32: no I, L, O or U, so the key survives being written down and read back. */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const BITS_PER_CHARACTER = 5;

/** Letters people commonly write for the digits they resemble. */
const LOOKALIKES: Record<string, string> = { O: "0", I: "1", L: "1" };

function encodeBase32(bytes: Uint8Array): string {
  let output = "";
  let buffer = 0;
  let bitCount = 0;

  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bitCount += 8;

    while (bitCount >= BITS_PER_CHARACTER) {
      bitCount -= BITS_PER_CHARACTER;
      output += ALPHABET.charAt((buffer >> bitCount) & 0b11111);
    }
  }

  return output;
}

/** Shows recovery key bytes the way the user writes them down: `ABCD-EFGH-…`. */
function formatRecoveryKey(bytes: Uint8Array): string {
  const encoded = encodeBase32(bytes);
  const groups = encoded.match(new RegExp(`.{1,${GROUP_SIZE}}`, "g")) ?? [];

  return groups.join("-");
}

/** Reads a typed or pasted recovery key, forgiving case, spaces, dashes and look-alike letters. */
function parseRecoveryKey(
  input: string,
): Result<Uint8Array<ArrayBuffer>, InvalidRecoveryKeyError> {
  const characters = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[OIL]/g, (character) => LOOKALIKES[character] ?? character);

  if (characters.length !== RECOVERY_KEY_LENGTH) {
    return err(new InvalidRecoveryKeyError());
  }

  const bytes = new Uint8Array(RECOVERY_KEY_BYTE_LENGTH);
  let buffer = 0;
  let bitCount = 0;
  let byteIndex = 0;

  for (const character of characters) {
    const value = ALPHABET.indexOf(character);

    if (value === -1) {
      return err(new InvalidRecoveryKeyError());
    }

    buffer = (buffer << BITS_PER_CHARACTER) | value;
    bitCount += BITS_PER_CHARACTER;

    if (bitCount >= 8) {
      bitCount -= 8;
      bytes[byteIndex] = (buffer >> bitCount) & 0xff;
      byteIndex += 1;
    }
  }

  return ok(bytes);
}

export { formatRecoveryKey, parseRecoveryKey, RECOVERY_KEY_BYTE_LENGTH };
