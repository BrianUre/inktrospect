import type {
  JournalKeyKind,
  JournalLanguage,
} from "@/features/journal/types/journal";
import type { Language } from "@/features/prompts/types/prompt";
import type { Database } from "@/types/database";

/**
 * Features declare the database's enums as plain unions, so they never import
 * the generated types. These checks fail the type check the moment a
 * regenerated schema and a feature's union stop matching.
 */
type IsSame<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

type Expect<T extends true> = T;

type Enums = Database["public"]["Enums"];

type LanguageMatchesSchema = Expect<IsSame<Language, Enums["language"]>>;

type JournalKeyKindMatchesSchema = Expect<
  IsSame<JournalKeyKind, Enums["journal_key_kind"]>
>;

type JournalLanguageMatchesSchema = Expect<
  IsSame<JournalLanguage, Enums["language"]>
>;

export type {
  JournalKeyKindMatchesSchema,
  JournalLanguageMatchesSchema,
  LanguageMatchesSchema,
};
