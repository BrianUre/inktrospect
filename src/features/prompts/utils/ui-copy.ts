import type { Language } from "../types/prompt";

interface UiCopyInterface {
  promptOfTheDay: string;
  filterBy: string;
  categories: string;
  tags: string;
  clearFilters: string;
  openFilters: string;
  closeFilters: string;
  previousPrompt: string;
  nextPrompt: string;
  noPrompts: string;
  noPromptsHint: string;
  endOfDeck: string;
  shuffleAgain: string;
  slowDown: string;
  loadFailed: string;
  language: string;
  swipeHint: string;
}

const UI_COPY: Record<Language, UiCopyInterface> = {
  en: {
    promptOfTheDay: "Prompt of the day",
    filterBy: "Filter by",
    categories: "Categories",
    tags: "Tags",
    clearFilters: "Clear filters",
    openFilters: "Filter prompts",
    closeFilters: "Close filters",
    previousPrompt: "Previous prompt",
    nextPrompt: "Next prompt",
    noPrompts: "No prompts match these filters",
    noPromptsHint: "Try another category or tag.",
    endOfDeck: "You've seen every prompt here.",
    shuffleAgain: "Shuffle again",
    slowDown:
      "Take a moment to read each prompt. You can filter them by tapping the Inkie at the top.",
    loadFailed: "We couldn't load more prompts. Please try again.",
    language: "Language",
    swipeHint: "Swipe or use the arrow keys",
  },
  es: {
    promptOfTheDay: "Pregunta del día",
    filterBy: "Filtrar por",
    categories: "Categorías",
    tags: "Etiquetas",
    clearFilters: "Quitar filtros",
    openFilters: "Filtrar preguntas",
    closeFilters: "Cerrar filtros",
    previousPrompt: "Pregunta anterior",
    nextPrompt: "Siguiente pregunta",
    noPrompts: "Ninguna pregunta coincide con estos filtros",
    noPromptsHint: "Prueba con otra categoría o etiqueta.",
    endOfDeck: "Ya has visto todas las preguntas.",
    shuffleAgain: "Volver a mezclar",
    slowDown:
      "Tómate un momento para leer cada pregunta. Puedes filtrarlas tocando a Inkie arriba.",
    loadFailed: "No pudimos cargar más preguntas. Inténtalo de nuevo.",
    language: "Idioma",
    swipeHint: "Desliza o usa las flechas",
  },
  fr: {
    promptOfTheDay: "Question du jour",
    filterBy: "Filtrer par",
    categories: "Catégories",
    tags: "Étiquettes",
    clearFilters: "Effacer les filtres",
    openFilters: "Filtrer les questions",
    closeFilters: "Fermer les filtres",
    previousPrompt: "Question précédente",
    nextPrompt: "Question suivante",
    noPrompts: "Aucune question ne correspond à ces filtres",
    noPromptsHint: "Essaie une autre catégorie ou étiquette.",
    endOfDeck: "Tu as vu toutes les questions.",
    shuffleAgain: "Mélanger à nouveau",
    slowDown:
      "Prends le temps de lire chaque question. Tu peux les filtrer en touchant Inkie en haut.",
    loadFailed: "Impossible de charger plus de questions. Réessaie.",
    language: "Langue",
    swipeHint: "Glisse ou utilise les flèches",
  },
};

function getUiCopy(language: Language): UiCopyInterface {
  return UI_COPY[language];
}

export { getUiCopy };
export type { UiCopyInterface };
