/** The signed-in user as the UI needs them: identity from the session, editable data from `profiles`. */
interface AccountInterface {
  id: string;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
}

/** A user's `profiles` row: what they can edit, and the avatar Google gave them. */
interface ProfileInterface {
  displayName: string | null;
  avatarUrl: string | null;
}

/** What the profile page can change. */
interface ProfileInputInterface {
  displayName: string;
}

/** The sign-up form, parsed. */
interface SignUpInputInterface {
  displayName: string;
  email: string;
  password: string;
}

/** The sign-in form, parsed. */
interface SignInInputInterface {
  email: string;
  password: string;
}

/** A form that only asks for the account's address, parsed. */
interface EmailInputInterface {
  email: string;
}

/** The "choose a new password" form, parsed. */
interface NewPasswordInputInterface {
  password: string;
}

/** What a refused credentials action hands back to its form. */
interface CredentialsActionErrorInterface {
  code: string;
  message: string;
  fieldErrors: Partial<Record<string, string>>;
}

export type {
  AccountInterface,
  CredentialsActionErrorInterface,
  EmailInputInterface,
  NewPasswordInputInterface,
  ProfileInputInterface,
  ProfileInterface,
  SignInInputInterface,
  SignUpInputInterface,
};
