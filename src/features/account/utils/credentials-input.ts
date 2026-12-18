import { z } from "zod";

import { err, ok, type Result } from "@/types/result";

import type {
  EmailInputInterface,
  NewPasswordInputInterface,
  SignInInputInterface,
  SignUpInputInterface,
} from "../types/account";
import { InvalidCredentialsInputError } from "../types/errors";
import { DISPLAY_NAME_MAX_LENGTH } from "./profile-input";

/** Mirrors `minimum_password_length` in `supabase/config.toml`. */
const PASSWORD_MIN_LENGTH = 8;

/** bcrypt, which the auth service hashes with, ignores everything past 72 bytes. */
const PASSWORD_MAX_LENGTH = 72;

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."));

const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use ${PASSWORD_MIN_LENGTH} characters or more.`)
  .max(PASSWORD_MAX_LENGTH, `Use ${PASSWORD_MAX_LENGTH} characters or fewer.`);

const signUpInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Enter a name.")
    .max(
      DISPLAY_NAME_MAX_LENGTH,
      `Use ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`,
    ),
  email: emailSchema,
  password: newPasswordSchema,
});

// An existing password is only checked for presence: the rules it was made
// under may have been looser than today's.
const signInInputSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

const emailInputSchema = z.object({ email: emailSchema });

const newPasswordInputSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords don't match.",
  })
  .transform(({ password }) => ({ password }));

/**
 * Parses a form's values with its schema, keeping the first message per field.
 * @param schema The form's schema.
 * @param raw The submitted values.
 * @returns The parsed values, or the field errors.
 */
function parseCredentials<Output>(
  schema: z.ZodType<Output>,
  raw: unknown,
): Result<Output, InvalidCredentialsInputError> {
  const parsed = schema.safeParse(raw);

  if (parsed.success) {
    return ok(parsed.data);
  }

  const fieldErrors: Partial<Record<string, string>> = {};

  parsed.error.issues.forEach((issue) => {
    const field = String(issue.path[0] ?? "form");
    fieldErrors[field] ??= issue.message;
  });

  return err(new InvalidCredentialsInputError(fieldErrors));
}

/**
 * Parses the sign-up form. Called by the `signUpWithPassword` Server Action.
 * @param raw The submitted `displayName`, `email` and `password`.
 * @returns The trimmed name, the lower-cased email and the password, or the field errors.
 */
function parseSignUpInput(
  raw: unknown,
): Result<SignUpInputInterface, InvalidCredentialsInputError> {
  return parseCredentials(signUpInputSchema, raw);
}

/**
 * Parses the sign-in form. Called by the `signInWithPassword` Server Action.
 * @param raw The submitted `email` and `password`.
 * @returns The lower-cased email and the password, or the field errors.
 */
function parseSignInInput(
  raw: unknown,
): Result<SignInInputInterface, InvalidCredentialsInputError> {
  return parseCredentials(signInInputSchema, raw);
}

/**
 * Parses a form that only asks for the account's address. Called by the
 * `requestPasswordLink` Server Action.
 * @param raw The submitted `email`.
 * @returns The lower-cased email, or the field error.
 */
function parseEmailInput(
  raw: unknown,
): Result<EmailInputInterface, InvalidCredentialsInputError> {
  return parseCredentials(emailInputSchema, raw);
}

/**
 * Parses the "choose a new password" form. Called by the `setPassword` Server Action.
 * @param raw The submitted `password` and `confirmPassword`.
 * @returns The password once both fields agree, or the field errors.
 */
function parseNewPasswordInput(
  raw: unknown,
): Result<NewPasswordInputInterface, InvalidCredentialsInputError> {
  return parseCredentials(newPasswordInputSchema, raw);
}

export {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  parseEmailInput,
  parseNewPasswordInput,
  parseSignInInput,
  parseSignUpInput,
};
