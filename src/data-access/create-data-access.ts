import { CommunityPromptStore } from "./community-prompt-store";
import type { DatabaseClient } from "./database-client";
import { InspoStore } from "./inspo-store";
import { JournalStore } from "./journal-store";
import { ProfileStore } from "./profile-store";
import { PromptStore } from "./prompt-store";
import { SessionStore } from "./session-store";

/**
 * Every store, built on one client. The app's only way to the database: pages,
 * boards and Server Actions get it from `getDataAccess()`, client components
 * from `getBrowserDataAccess()`.
 */
interface DataAccessInterface {
  session: SessionStore;
  profiles: ProfileStore;
  prompts: PromptStore;
  communityPrompts: CommunityPromptStore;
  inspo: InspoStore;
  journal: JournalStore;
}

/**
 * Builds the stores on a client. Called by `getDataAccess` (server) and
 * `getBrowserDataAccess` (browser).
 * @param client A database client carrying the visitor's session.
 */
function createDataAccess(client: DatabaseClient): DataAccessInterface {
  return {
    session: new SessionStore(client),
    profiles: new ProfileStore(client),
    prompts: new PromptStore(client),
    communityPrompts: new CommunityPromptStore(client),
    inspo: new InspoStore(client),
    journal: new JournalStore(client),
  };
}

export { createDataAccess };
export type { DataAccessInterface };
