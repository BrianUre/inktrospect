import { err, ok, type Result } from "@/types/result";

import {
  type DecryptionFailedError,
  PasskeyCancelledError,
  PasskeyPrfUnsupportedError,
  PasskeyUnavailableError,
} from "../types/errors";
import type {
  JournalKeySlotInterface,
  NewJournalKeySlotInterface,
} from "../types/journal";
import { deriveAesKeyWithHkdf } from "./aes-gcm";
import {
  base64ToBytes,
  base64UrlToBytes,
  bytesToBase64,
  bytesToBase64Url,
  randomBytes,
  utf8Encode,
} from "./encoding";
import { openJournalKey, sealJournalKey } from "./journal-key";

/**
 * Passkeys here are not used to sign in: Google does that. They are used for
 * their PRF extension, which turns a stored input (the slot's salt) into a
 * secret the authenticator only releases after Face ID, a fingerprint or a PIN.
 * That secret wraps the journal key. Nothing is verified on the server, so the
 * challenge is just random bytes.
 */

const PRF_SALT_LENGTH = 32;

const CHALLENGE_LENGTH = 32;

const HKDF_INFO = "inktrospect journal passkey v1";

const RELYING_PARTY_NAME = "Inktrospect";

type PasskeyError =
  PasskeyUnavailableError | PasskeyCancelledError | PasskeyPrfUnsupportedError;

/** Whether this browser can try a passkey at all. PRF support is only known for sure once one is used. */
async function canUsePasskeys(): Promise<boolean> {
  if (
    typeof window === "undefined" ||
    window.PublicKeyCredential === undefined
  ) {
    return false;
  }

  if (!window.isSecureContext) {
    return false;
  }

  // Newer browsers say outright whether they support PRF; older ones get the benefit of the doubt.
  if (typeof PublicKeyCredential.getClientCapabilities !== "function") {
    return true;
  }

  const capabilities = await PublicKeyCredential.getClientCapabilities();
  const prfCapability: unknown = capabilities["extension:prf"];

  return prfCapability !== false;
}

/** The WebAuthn calls throw DOMExceptions; "NotAllowedError" covers cancelling and timing out. */
function toPasskeyError(error: unknown): PasskeyError {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return new PasskeyCancelledError();
  }

  return new PasskeyUnavailableError();
}

function readPrfOutput(
  credential: PublicKeyCredential,
): Uint8Array<ArrayBuffer> | null {
  const first = credential.getClientExtensionResults().prf?.results?.first;

  if (first === undefined) {
    return null;
  }

  // The output arrives as an ArrayBuffer or a view, depending on the browser.
  return first instanceof ArrayBuffer
    ? new Uint8Array(first)
    : new Uint8Array(
        first.buffer.slice(
          first.byteOffset,
          first.byteOffset + first.byteLength,
        ),
      );
}

interface PasskeySecretInterface {
  credentialId: string;
  salt: Uint8Array<ArrayBuffer>;
  prfOutput: Uint8Array<ArrayBuffer>;
}

interface EvaluatePasskeyOptions {
  /** base64url credential ids with their slot salts. */
  candidates: { credentialId: string; salt: Uint8Array<ArrayBuffer> }[];
}

/** Asks the user for one of the given passkeys and returns its PRF secret. */
async function evaluatePasskey({
  candidates,
}: EvaluatePasskeyOptions): Promise<
  Result<PasskeySecretInterface, PasskeyError>
> {
  let credential: Credential | null;

  try {
    credential = await navigator.credentials.get({
      publicKey: {
        challenge: randomBytes(CHALLENGE_LENGTH),
        rpId: window.location.hostname,
        userVerification: "required",
        allowCredentials: candidates.map(({ credentialId }) => ({
          type: "public-key",
          id: base64UrlToBytes(credentialId),
        })),
        extensions: {
          prf: {
            evalByCredential: Object.fromEntries(
              candidates.map(({ credentialId, salt }) => [
                credentialId,
                { first: salt },
              ]),
            ),
          },
        },
      },
    });
  } catch (error) {
    return err(toPasskeyError(error));
  }

  if (!(credential instanceof PublicKeyCredential)) {
    return err(new PasskeyUnavailableError());
  }

  const credentialId = bytesToBase64Url(new Uint8Array(credential.rawId));
  const candidate = candidates.find(
    (item) => item.credentialId === credentialId,
  );
  const prfOutput = readPrfOutput(credential);

  if (candidate === undefined) {
    return err(new PasskeyUnavailableError());
  }

  if (prfOutput === null) {
    return err(new PasskeyPrfUnsupportedError());
  }

  return ok({ credentialId, salt: candidate.salt, prfOutput });
}

interface RegisterPasskeyOptions {
  userId: string;
  /** Shown in the user's passkey manager, so they can tell this passkey apart. */
  userName: string;
  /** Passkeys already on the journal, so the browser doesn't make a second one in the same place. */
  excludeCredentialIds: string[];
}

/** Makes a new passkey and returns its PRF secret, ready to wrap the journal key. */
async function registerPasskey({
  userId,
  userName,
  excludeCredentialIds,
}: RegisterPasskeyOptions): Promise<
  Result<PasskeySecretInterface, PasskeyError>
> {
  const salt = randomBytes(PRF_SALT_LENGTH);
  let credential: Credential | null;

  try {
    credential = await navigator.credentials.create({
      publicKey: {
        challenge: randomBytes(CHALLENGE_LENGTH),
        rp: { id: window.location.hostname, name: RELYING_PARTY_NAME },
        user: { id: utf8Encode(userId), name: userName, displayName: userName },
        // ES256 and RS256: what every authenticator supports.
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 },
        ],
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "required",
        },
        excludeCredentials: excludeCredentialIds.map((credentialId) => ({
          type: "public-key",
          id: base64UrlToBytes(credentialId),
        })),
        extensions: { prf: { eval: { first: salt } } },
      },
    });
  } catch (error) {
    return err(toPasskeyError(error));
  }

  if (!(credential instanceof PublicKeyCredential)) {
    return err(new PasskeyUnavailableError());
  }

  const credentialId = bytesToBase64Url(new Uint8Array(credential.rawId));
  const extensionResults = credential.getClientExtensionResults().prf;

  if (extensionResults?.enabled === false) {
    return err(new PasskeyPrfUnsupportedError());
  }

  // Some authenticators return the secret at creation; the rest need one more tap.
  const prfOutput = readPrfOutput(credential);

  if (prfOutput !== null) {
    return ok({ credentialId, salt, prfOutput });
  }

  return evaluatePasskey({ candidates: [{ credentialId, salt }] });
}

interface CreatePasskeySlotOptions {
  journalKeyBytes: Uint8Array<ArrayBuffer>;
  userId: string;
  secret: PasskeySecretInterface;
  label: string;
}

async function createPasskeySlot({
  journalKeyBytes,
  userId,
  secret,
  label,
}: CreatePasskeySlotOptions): Promise<NewJournalKeySlotInterface> {
  const wrappingKey = await deriveAesKeyWithHkdf({
    secret: secret.prfOutput,
    salt: secret.salt,
    info: HKDF_INFO,
  });
  const sealed = await sealJournalKey({
    journalKeyBytes,
    wrappingKey,
    userId,
    kind: "passkey",
  });

  return {
    kind: "passkey",
    wrappedKey: sealed.ciphertext,
    iv: sealed.iv,
    salt: bytesToBase64(secret.salt),
    kdfParams: null,
    credentialId: secret.credentialId,
    label,
  };
}

interface UnlockWithPasskeyOptions {
  slots: JournalKeySlotInterface[];
  userId: string;
}

/** Asks for any of the journal's passkeys and opens the journal key with it. */
async function unlockWithPasskey({
  slots,
  userId,
}: UnlockWithPasskeyOptions): Promise<
  Result<Uint8Array<ArrayBuffer>, PasskeyError | DecryptionFailedError>
> {
  const passkeySlots = slots.filter(
    (slot): slot is JournalKeySlotInterface & { credentialId: string } =>
      slot.kind === "passkey" && slot.credentialId !== null,
  );
  const secret = await evaluatePasskey({
    candidates: passkeySlots.map((slot) => ({
      credentialId: slot.credentialId,
      salt: base64ToBytes(slot.salt),
    })),
  });

  if (!secret.ok) {
    return secret;
  }

  const slot = passkeySlots.find(
    (item) => item.credentialId === secret.value.credentialId,
  );

  if (slot === undefined) {
    return err(new PasskeyUnavailableError());
  }

  const wrappingKey = await deriveAesKeyWithHkdf({
    secret: secret.value.prfOutput,
    salt: secret.value.salt,
    info: HKDF_INFO,
  });

  return openJournalKey({
    wrappedKey: slot.wrappedKey,
    iv: slot.iv,
    wrappingKey,
    userId,
    kind: "passkey",
  });
}

export {
  canUsePasskeys,
  createPasskeySlot,
  registerPasskey,
  unlockWithPasskey,
};
export type { PasskeyError, PasskeySecretInterface };
