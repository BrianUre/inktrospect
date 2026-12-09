/** The signed-in user as the session states them, verified from its JWT. */
interface SessionUserInterface {
  id: string;
  email: string | null;
}

export type { SessionUserInterface };
