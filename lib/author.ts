import { CONTACT_EMAILS } from "./brand";

/** Profil de Bernard Ossete Obela — auteur fondateur des ouvrages SOLEIL D'AFRIK ÉDITIONS. */

/** Forme utilisée dans les phrases (ex. « de Bernard Ossete Obela »). */
export const AUTHOR_NAME = "Bernard Ossete Obela";

/** Nom affiché lorsqu'aucun auteur n'est renseigné sur le livre. */
export function displayLivreAuteur(auteur?: string | null): string {
  const trimmed = auteur?.trim();
  return trimmed || AUTHOR_NAME;
}

export const AUTHOR_PHOTOS = [
  { src: "/author/ossete-1.png", alt: "Bernard Ossete Obela — portrait 1" },
  { src: "/author/ossete-2.png", alt: "Bernard Ossete Obela — portrait 2" },
  { src: "/author/ossete-3.png", alt: "Bernard Ossete Obela — portrait 3" },
] as const;

export const AUTHOR = {
  name: "Bernard OSSETE OBELA",
  role: "Auteur fondateur · Économiste · Journaliste d'investigation",
  contactEmail: CONTACT_EMAILS.author,
  lead:
    "Bernard Ossete Obela est l'auteur principal publié par SOLEIL D'AFRIK ÉDITIONS. Titulaire d'une licence en sciences économiques de l'Université Marien Ngouabi de Brazzaville, journaliste d'investigation et spécialiste de la gouvernance institutionnelle et de la lutte anti-corruption, il conjugue analyse rigoureuse, enquête et écriture pour éclairer les enjeux publics au Congo et en Francophonie.",
  highlights: [
    {
      title: "Formation académique",
      items: [
        "Licence en sciences économiques à l'Université Marien Ngouabi (Brazzaville).",
      ],
    },
    {
      title: "Industrie pétrolière",
      items: [
        "Formation à l'IFP (Institut français du pétrole), Rueil-Malmaison, financée par la Banque mondiale (IDA).",
        "Initiation à l'exploration-production, au cadre juridique et contractuel de l'exploration-production, à la maîtrise des coûts pétroliers, à la gestion de la production et à la commercialisation des hydrocarbures.",
      ],
    },
    {
      title: "Journalisme & gouvernance",
      items: [
        "Journaliste d'investigation, diplômé du programme « Information et gouvernance » de l'Institut de la Banque mondiale (World Bank Institute – WBI).",
        "Spécialiste en gouvernance institutionnelle et anti-corruption.",
        "Secrétaire chargé des relations publiques et des enquêtes à la Plateforme des associations de lutte contre la corruption au Congo.",
      ],
    },
    {
      title: "Littérature & distinctions",
      items: [
        "Auteur de plusieurs ouvrages inédits, édités et diffusés par SOLEIL D'AFRIK ÉDITIONS.",
        "Diplômé d'honneur — Prix Francophonie du concours international Euro-Poésie UNICEF (Paris, 2013).",
      ],
    },
  ],
} as const;
