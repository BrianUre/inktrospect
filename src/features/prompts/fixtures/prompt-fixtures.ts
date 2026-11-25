import type { PromptInterface } from "../types/prompt";
import type { PromptDeckInterface } from "../utils/prompt-deck";

const category = { id: 1, slug: "introspection", name: "Introspection" };

function buildPrompt(id: number): PromptInterface {
  return {
    id,
    content: `Prompt number ${id}`,
    category,
    tags: [{ id: 4, name: "emotions" }],
  };
}

const firstPrompt = buildPrompt(1);
const secondPrompt = buildPrompt(2);
const thirdPrompt = buildPrompt(3);

/** A deck partway through its first round. */
const deckMidRound: PromptDeckInterface = {
  prompts: [firstPrompt, secondPrompt],
  roundStart: 0,
  isRoundComplete: false,
};

/** A deck that has dealt every prompt of its first round, ending on `thirdPrompt`. */
const deckRoundComplete: PromptDeckInterface = {
  prompts: [firstPrompt, secondPrompt, thirdPrompt],
  roundStart: 0,
  isRoundComplete: true,
};

/** A deck into its second round: the first round dealt all three prompts, the second has dealt two so far. */
const deckSecondRound: PromptDeckInterface = {
  prompts: [firstPrompt, secondPrompt, thirdPrompt, secondPrompt, firstPrompt],
  roundStart: 3,
  isRoundComplete: false,
};

/** A row shaped like the output of the `prompt_card` SQL function. */
const validPromptCardRow: unknown = firstPrompt;

const promptCardRowMissingContent: unknown = {
  id: 9,
  category,
  tags: [],
};

const invalidShapeErrorCode = "INVALID_PROMPT_SHAPE";

const searchParams = {
  valid: { lang: "fr", category: "2", tag: "5" },
  malformed: {
    lang: "de",
    category: "-3",
    tag: ["5", "6"],
    collection: "official",
  },
  community: { collection: "community", category: "2", tag: "5" },
};

const parsedFilters = {
  valid: {
    collection: "app",
    language: "fr",
    categoryId: 2,
    tagId: 5,
  },
  defaults: {
    collection: "app",
    language: "en",
    categoryId: null,
    tagId: null,
  },
  community: {
    collection: "community",
    language: "en",
    categoryId: 2,
    tagId: null,
  },
} as const;

const unknownLanguage = "de";
const defaultLanguage = "en";

const swipeTimestamps = {
  rushed: [1000, 1600, 2200],
  relaxed: [1000, 1600, 4000],
  tooFew: [1000, 1200],
  history: [100, 200, 300],
  next: 400,
  afterRecording: [200, 300, 400],
};

export {
  buildPrompt,
  deckMidRound,
  deckRoundComplete,
  deckSecondRound,
  defaultLanguage,
  firstPrompt,
  invalidShapeErrorCode,
  parsedFilters,
  promptCardRowMissingContent,
  searchParams,
  secondPrompt,
  swipeTimestamps,
  thirdPrompt,
  unknownLanguage,
  validPromptCardRow,
};
