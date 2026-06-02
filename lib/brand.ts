export const SITE_NAME = "SOLEIL D'AFRIK ÉDITIONS";

export const CONTACT_EMAILS = {
  author: "osseteobela.contact@gmail.com",
  /** Nous contacter (éditorial, commercial, général) */
  company: "soleildafrik.contact@gmail.com",
  /** Assistance et données personnelles */
  support: "soleildafrik.contact@gmail.com",
  /** Contact IgniteX™ — assistance technique plateforme */
  ignitex: "pejoofficiel@gmail.com",
} as const;
export const SITE_TAGLINE =
  "Librairie numérique — Congo-Brazzaville";
export const SITE_DESCRIPTION =
  "Découvrez, achetez et lisez des livres numériques.";

export const IGNITEX_CREDIT =
  "Site web conçu et réalisé par IgniteX™ — marque déposée sous l'égide de PEJOSOFT CORPORATION, JM TECHNOLOGIES et Vivaldi BKT.";

export const FOOTER_NAV = {
  decouvrir: [
    { href: "/", label: "Accueil" },
    { href: "/a-propos", label: "À propos" },
    { href: "/contacter", label: "Nous contacter" },
    { href: "/auteur", label: "Auteur" },
  ],
  compte: [
    { href: "/bibliotheque", label: "Ma bibliothèque" },
    { href: "/connexion", label: "Connexion" },
    { href: "/inscription", label: "Créer un compte" },
  ],
} as const;
