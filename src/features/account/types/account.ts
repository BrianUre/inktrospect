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

export type { AccountInterface, ProfileInputInterface, ProfileInterface };
