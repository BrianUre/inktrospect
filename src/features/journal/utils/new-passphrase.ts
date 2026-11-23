import { err, ok, type Result } from "@/types/result";

/**
 * The passphrase is the one secret here a person chooses, and anyone holding a
 * copy of the database could try to guess it offline. Argon2id makes each
 * guess slow; length is what makes the number of guesses huge.
 */
const PASSPHRASE_MIN_LENGTH = 12;

const PASSPHRASE_MAX_LENGTH = 256;

interface PassphraseProblemInterface {
  field: "passphrase" | "confirmation";
  message: string;
}

interface NewPassphraseInput {
  passphrase: string;
  confirmation: string;
}

function checkNewPassphrase({
  passphrase,
  confirmation,
}: NewPassphraseInput): Result<string, PassphraseProblemInterface> {
  if (passphrase.length < PASSPHRASE_MIN_LENGTH) {
    return err({
      field: "passphrase",
      message: `Use at least ${PASSPHRASE_MIN_LENGTH} characters. A short sentence works well.`,
    });
  }

  if (passphrase.length > PASSPHRASE_MAX_LENGTH) {
    return err({
      field: "passphrase",
      message: `Use ${PASSPHRASE_MAX_LENGTH} characters or fewer.`,
    });
  }

  if (passphrase !== confirmation) {
    return err({
      field: "confirmation",
      message: "The passphrases don't match.",
    });
  }

  return ok(passphrase);
}

export { checkNewPassphrase, PASSPHRASE_MIN_LENGTH };
export type { PassphraseProblemInterface };
