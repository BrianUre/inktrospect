import type { CommunityFieldErrorCode } from "../types/errors";
import type {
  CommunityActionFailureInterface,
  Language,
} from "../types/prompt";
import {
  COMMUNITY_PROMPT_MAX_LENGTH,
  COMMUNITY_PROMPT_MIN_LENGTH,
} from "./community-prompt-input";

interface CommunityCopyInterface {
  collectionLabel: string;
  appPrompts: string;
  communityPrompts: string;
  intro: string;
  sortLabel: string;
  sortNewest: string;
  sortTop: string;
  sharePrompt: string;
  signInToShare: string;
  promptLabel: string;
  promptPlaceholder: string;
  writtenIn: string;
  category: string;
  postAnonymously: string;
  anonymousHint: string;
  creditedAs: (name: string) => string;
  creditedWithoutName: string;
  changeName: string;
  share: string;
  cancel: string;
  characterCount: (count: number) => string;
  shared: string;
  sharedInOtherLanguage: (languageName: string) => string;
  byAuthor: (name: string) => string;
  anonymous: string;
  byYou: string;
  byYouAnonymously: string;
  upvote: string;
  removeUpvote: string;
  upvoteCount: (count: number) => string;
  signInToUpvote: string;
  report: string;
  reportTitle: string;
  reportBody: string;
  reported: string;
  deletePrompt: string;
  deleteTitle: string;
  deleteBody: string;
  deleted: string;
  keepIt: string;
  loadMore: string;
  empty: string;
  emptyInCategory: string;
  emptyHint: string;
  fieldErrors: Record<CommunityFieldErrorCode, string>;
  actionErrors: Record<CommunityActionFailureInterface["code"], string>;
}

const COMMUNITY_COPY: Record<Language, CommunityCopyInterface> = {
  en: {
    collectionLabel: "Show prompts from",
    appPrompts: "App prompts",
    communityPrompts: "Community",
    intro: "Prompts shared by people who journal here.",
    sortLabel: "Sort prompts",
    sortNewest: "Newest",
    sortTop: "Top",
    sharePrompt: "Share a prompt",
    signInToShare: "Sign in to share a prompt",
    promptLabel: "Your prompt",
    promptPlaceholder: "A question worth journaling about…",
    writtenIn: "Written in",
    category: "Category",
    postAnonymously: "Post anonymously",
    anonymousHint: "Other people won't see who wrote it.",
    creditedAs: (name) => `Others will see it as yours, signed “${name}”.`,
    creditedWithoutName:
      "You have no display name yet, so it will show as anonymous.",
    changeName: "Change your name",
    share: "Share",
    cancel: "Cancel",
    characterCount: (count) => `${count}/${COMMUNITY_PROMPT_MAX_LENGTH}`,
    shared: "Prompt shared",
    sharedInOtherLanguage: (languageName) =>
      `Prompt shared. You'll find it when reading in ${languageName}.`,
    byAuthor: (name) => `by ${name}`,
    anonymous: "Anonymous",
    byYou: "by you",
    byYouAnonymously: "by you, anonymously",
    upvote: "Upvote",
    removeUpvote: "Remove upvote",
    upvoteCount: (count) => (count === 1 ? "1 upvote" : `${count} upvotes`),
    signInToUpvote: "Sign in to upvote",
    report: "Report",
    reportTitle: "Report this prompt?",
    reportBody:
      "You won't see it again. When enough people report a prompt, it's hidden until we've looked at it.",
    reported: "Thanks for letting us know. You won't see this prompt again.",
    deletePrompt: "Delete",
    deleteTitle: "Delete your prompt?",
    deleteBody: "It will be gone for good, along with its upvotes.",
    deleted: "Prompt deleted",
    keepIt: "Keep it",
    loadMore: "Show more",
    empty: "No community prompts in English yet",
    emptyInCategory: "No community prompts in this category yet",
    emptyHint: "Be the first to share one.",
    fieldErrors: {
      CONTENT_TOO_SHORT: `Write at least ${COMMUNITY_PROMPT_MIN_LENGTH} characters.`,
      CONTENT_TOO_LONG: `Use ${COMMUNITY_PROMPT_MAX_LENGTH} characters or fewer.`,
      LANGUAGE_REQUIRED: "Pick the language you wrote it in.",
      CATEGORY_REQUIRED: "Pick a category.",
    },
    actionErrors: {
      INVALID_COMMUNITY_PROMPT_INPUT: "Please check the form.",
      INVALID_PROMPT_ID: "This prompt is no longer available.",
      PROMPT_UNAVAILABLE: "This prompt is no longer available.",
      NOT_SIGNED_IN: "Your session has ended. Please sign in again.",
      COMMUNITY_RATE_LIMITED:
        "You've done that a lot in a short time. Please try again later.",
      DUPLICATE_PROMPT: "This prompt has already been shared.",
      COMMUNITY_WRITE_FAILED: "Something went wrong. Please try again.",
    },
  },
  es: {
    collectionLabel: "Mostrar preguntas de",
    appPrompts: "Preguntas de la app",
    communityPrompts: "Comunidad",
    intro: "Preguntas compartidas por quienes escriben su diario aquí.",
    sortLabel: "Ordenar preguntas",
    sortNewest: "Recientes",
    sortTop: "Más votadas",
    sharePrompt: "Compartir una pregunta",
    signInToShare: "Inicia sesión para compartir una pregunta",
    promptLabel: "Tu pregunta",
    promptPlaceholder: "Una pregunta sobre la que valga la pena escribir…",
    writtenIn: "Escrita en",
    category: "Categoría",
    postAnonymously: "Publicar de forma anónima",
    anonymousHint: "Nadie más verá quién la escribió.",
    creditedAs: (name) => `Los demás la verán firmada como «${name}».`,
    creditedWithoutName:
      "Aún no tienes un nombre visible, así que aparecerá como anónima.",
    changeName: "Cambiar tu nombre",
    share: "Compartir",
    cancel: "Cancelar",
    characterCount: (count) => `${count}/${COMMUNITY_PROMPT_MAX_LENGTH}`,
    shared: "Pregunta compartida",
    sharedInOtherLanguage: (languageName) =>
      `Pregunta compartida. La encontrarás al leer en ${languageName}.`,
    byAuthor: (name) => `de ${name}`,
    anonymous: "Anónima",
    byYou: "tuya",
    byYouAnonymously: "tuya, anónima",
    upvote: "Votar",
    removeUpvote: "Quitar voto",
    upvoteCount: (count) => (count === 1 ? "1 voto" : `${count} votos`),
    signInToUpvote: "Inicia sesión para votar",
    report: "Denunciar",
    reportTitle: "¿Denunciar esta pregunta?",
    reportBody:
      "No volverás a verla. Cuando suficientes personas denuncian una pregunta, se oculta hasta que la revisemos.",
    reported: "Gracias por avisarnos. No volverás a ver esta pregunta.",
    deletePrompt: "Eliminar",
    deleteTitle: "¿Eliminar tu pregunta?",
    deleteBody: "Desaparecerá para siempre, junto con sus votos.",
    deleted: "Pregunta eliminada",
    keepIt: "Conservarla",
    loadMore: "Ver más",
    empty: "Aún no hay preguntas de la comunidad en español",
    emptyInCategory: "Aún no hay preguntas de la comunidad en esta categoría",
    emptyHint: "Sé la primera persona en compartir una.",
    fieldErrors: {
      CONTENT_TOO_SHORT: `Escribe al menos ${COMMUNITY_PROMPT_MIN_LENGTH} caracteres.`,
      CONTENT_TOO_LONG: `Usa ${COMMUNITY_PROMPT_MAX_LENGTH} caracteres o menos.`,
      LANGUAGE_REQUIRED: "Elige el idioma en que la escribiste.",
      CATEGORY_REQUIRED: "Elige una categoría.",
    },
    actionErrors: {
      INVALID_COMMUNITY_PROMPT_INPUT: "Revisa el formulario.",
      INVALID_PROMPT_ID: "Esta pregunta ya no está disponible.",
      PROMPT_UNAVAILABLE: "Esta pregunta ya no está disponible.",
      NOT_SIGNED_IN: "Tu sesión ha terminado. Vuelve a iniciar sesión.",
      COMMUNITY_RATE_LIMITED:
        "Has hecho eso muchas veces en poco tiempo. Inténtalo más tarde.",
      DUPLICATE_PROMPT: "Esta pregunta ya se ha compartido.",
      COMMUNITY_WRITE_FAILED: "Algo salió mal. Inténtalo de nuevo.",
    },
  },
  fr: {
    collectionLabel: "Afficher les questions de",
    appPrompts: "Questions de l'app",
    communityPrompts: "Communauté",
    intro: "Des questions partagées par celles et ceux qui écrivent ici.",
    sortLabel: "Trier les questions",
    sortNewest: "Récentes",
    sortTop: "Populaires",
    sharePrompt: "Partager une question",
    signInToShare: "Connecte-toi pour partager une question",
    promptLabel: "Ta question",
    promptPlaceholder: "Une question qui vaut la peine d'écrire…",
    writtenIn: "Écrite en",
    category: "Catégorie",
    postAnonymously: "Publier anonymement",
    anonymousHint: "Personne d'autre ne verra qui l'a écrite.",
    creditedAs: (name) => `Les autres la verront signée « ${name} ».`,
    creditedWithoutName:
      "Tu n'as pas encore de nom affiché, elle apparaîtra donc comme anonyme.",
    changeName: "Changer ton nom",
    share: "Partager",
    cancel: "Annuler",
    characterCount: (count) => `${count}/${COMMUNITY_PROMPT_MAX_LENGTH}`,
    shared: "Question partagée",
    sharedInOtherLanguage: (languageName) =>
      `Question partagée. Tu la trouveras en lisant en ${languageName}.`,
    byAuthor: (name) => `par ${name}`,
    anonymous: "Anonyme",
    byYou: "par toi",
    byYouAnonymously: "par toi, anonymement",
    upvote: "Voter",
    removeUpvote: "Retirer le vote",
    upvoteCount: (count) => (count === 1 ? "1 vote" : `${count} votes`),
    signInToUpvote: "Connecte-toi pour voter",
    report: "Signaler",
    reportTitle: "Signaler cette question ?",
    reportBody:
      "Tu ne la verras plus. Quand assez de personnes signalent une question, elle est masquée jusqu'à ce qu'on l'examine.",
    reported: "Merci de nous avoir prévenus. Tu ne verras plus cette question.",
    deletePrompt: "Supprimer",
    deleteTitle: "Supprimer ta question ?",
    deleteBody: "Elle disparaîtra définitivement, avec ses votes.",
    deleted: "Question supprimée",
    keepIt: "La garder",
    loadMore: "Voir plus",
    empty: "Pas encore de questions de la communauté en français",
    emptyInCategory:
      "Pas encore de questions de la communauté dans cette catégorie",
    emptyHint: "Sois la première personne à en partager une.",
    fieldErrors: {
      CONTENT_TOO_SHORT: `Écris au moins ${COMMUNITY_PROMPT_MIN_LENGTH} caractères.`,
      CONTENT_TOO_LONG: `Utilise ${COMMUNITY_PROMPT_MAX_LENGTH} caractères ou moins.`,
      LANGUAGE_REQUIRED: "Choisis la langue dans laquelle tu l'as écrite.",
      CATEGORY_REQUIRED: "Choisis une catégorie.",
    },
    actionErrors: {
      INVALID_COMMUNITY_PROMPT_INPUT: "Vérifie le formulaire.",
      INVALID_PROMPT_ID: "Cette question n'est plus disponible.",
      PROMPT_UNAVAILABLE: "Cette question n'est plus disponible.",
      NOT_SIGNED_IN: "Ta session a expiré. Reconnecte-toi.",
      COMMUNITY_RATE_LIMITED:
        "Tu as fait ça souvent en peu de temps. Réessaie plus tard.",
      DUPLICATE_PROMPT: "Cette question a déjà été partagée.",
      COMMUNITY_WRITE_FAILED: "Une erreur s'est produite. Réessaie.",
    },
  },
};

function getCommunityCopy(language: Language): CommunityCopyInterface {
  return COMMUNITY_COPY[language];
}

export { getCommunityCopy };
export type { CommunityCopyInterface };
