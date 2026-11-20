import type { Result } from "@/types/result";

/** One idea in the user's backlog. Done once `completedAt` is set. */
interface InspoIdeaInterface {
  id: number;
  title: string;
  description: string | null;
  categoryId: number | null;
  createdAt: string;
  completedAt: string | null;
}

/** A prompt category an idea can borrow, named in the page's language. */
interface InspoCategoryInterface {
  id: number;
  slug: string;
  name: string;
}

/** What the capture and edit forms submit, once validated. */
interface InspoIdeaInputInterface {
  title: string;
  description: string | null;
  categoryId: number | null;
}

/** The backlog split the way the page shows it. */
interface InspoBacklogInterface {
  open: InspoIdeaInterface[];
  done: InspoIdeaInterface[];
}

/** A change the page applies optimistically while its Server Action runs. */
type InspoIdeaChange =
  | { type: "complete"; id: number; completedAt: string }
  | { type: "reopen"; id: number }
  | { type: "remove"; id: number };

/** How a Server Action reports failure to the forms. */
interface InspoActionFailureInterface {
  code: string;
  message: string;
  fieldErrors: Partial<Record<string, string>>;
}

/** Server Actions return plain data: error classes don't survive the trip to the client. */
type InspoActionResult<T> = Result<T, InspoActionFailureInterface>;

export type {
  InspoActionFailureInterface,
  InspoActionResult,
  InspoBacklogInterface,
  InspoCategoryInterface,
  InspoIdeaChange,
  InspoIdeaInputInterface,
  InspoIdeaInterface,
};
