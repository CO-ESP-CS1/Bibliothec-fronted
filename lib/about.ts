import { AUTHOR, AUTHOR_NAME } from "./author";
import { CONTACT_EMAILS } from "./brand";

/** Présentation de SOLEIL D'AFRIK ÉDITIONS et de son auteur fondateur. */

export const ABOUT = {
  subtitle: "Maison d'édition numérique",
  lead:
    `SOLEIL D'AFRIK ÉDITIONS est la maison d'édition fondée pour diffuser les travaux de ${AUTHOR_NAME}. Basée au Congo-Brazzaville, elle rend le livre numérique accessible grâce à une plateforme moderne et un paiement local par Mobile Money.`,
  authorCard: {
    name: AUTHOR.name,
    role: AUTHOR.role,
    teaser: `Découvrez le parcours de ${AUTHOR_NAME}, dont les ouvrages structurent le catalogue SOLEIL D'AFRIK ÉDITIONS : économie, pétrole, gouvernance, enquête et littérature.`,
  },
  sections: [
    {
      title: "Notre mission",
      paragraphs: [
        `Nous publions et distribuons des ouvrages numériques de qualité, en mettant en avant les textes de ${AUTHOR_NAME} et les thématiques qui éclairent l'économie, la société et la citoyenneté congolaises.`,
        "À travers cette plateforme, nous rapprochons l'auteur et les lecteurs grâce à un parcours simple : découvrir, acheter en quelques clics et lire où que vous soyez.",
      ],
    },
    {
      title: `${AUTHOR_NAME}, auteur fondateur`,
      paragraphs: [
        `SOLEIL D'AFRIK ÉDITIONS s'appuie sur l'œuvre de ${AUTHOR_NAME}, économiste, journaliste d'investigation et auteur. Ses publications explorent l'industrie pétrolière, la gouvernance institutionnelle, la lutte anti-corruption et les questions de société, avec une plume nourrie par la recherche et le terrain.`,
        "Diplômé d'honneur du Prix Francophonie (Euro-Poésie UNICEF, Paris 2013) et auteur de plusieurs ouvrages inédits, il incarne l'ambition éditoriale de la maison : informer, analyser et ouvrir le débat au service du public congolais et francophone.",
      ],
    },
    {
      title: "Ce que nous proposons",
      paragraphs: [
        `Un catalogue d'e-books (PDF et autres formats) centré sur les publications de ${AUTHOR_NAME}, une lecture en ligne sécurisée et un paiement adapté au Congo via Mobile Money (MTN et Airtel).`,
        "Une offre de version physique sur demande, via contact WhatsApp, pour les lecteurs qui souhaitent posséder l'ouvrage en format papier.",
      ],
    },
    {
      title: "Nos engagements",
      paragraphs: [
        `Valoriser le travail de ${AUTHOR_NAME} et respecter les lecteurs par un haut niveau éditorial.`,
        "Favoriser l'accès à la culture par le numérique et construire une bibliothèque ouverte sur le Congo-Brazzaville, la Francophonie et les grands enjeux contemporains.",
      ],
    },
  ],
  values: [
    { label: "Auteur", description: `${AUTHOR_NAME} au cœur du catalogue` },
    { label: "Qualité", description: "Des ouvrages exigeants et documentés" },
    { label: "Proximité", description: "Paiement et usages locaux" },
    { label: "Innovation", description: "Lecture numérique et papier" },
  ],
  tabs: [
    {
      id: "confidentialite",
      label: "Confidentialité",
      title: "Protection de vos données",
      paragraphs: [
        "Nous collectons uniquement les informations nécessaires à la création de votre compte, au paiement et à l'accès sécurisé à vos livres.",
        "Vos données personnelles (nom, email, historique d'achat) ne sont ni revendues ni partagées à des fins commerciales externes. Elles sont traitées pour fournir le service de bibliothèque numérique.",
        `Vous pouvez demander la mise à jour ou la suppression de vos données en nous contactant à ${CONTACT_EMAILS.support}.`,
      ],
    },
    {
      id: "concepteur",
      label: "Concepteur",
      title: "Concepteur du système",
      paragraphs: [
        "Le système est conçu et réalisé par IgniteX™ pour SOLEIL D'AFRIK ÉDITIONS, avec une architecture orientée performance, sécurité et expérience mobile.",
        "Marque déposée sous l'égide de PEJOSOFT CORPORATION, JM TECHNOLOGIES et Vivaldi BKT.",
        `Contact technique : ${CONTACT_EMAILS.support} · +242 06 667 05 02 (WhatsApp).`,
        "Disponibilité : assistance technique du lundi au samedi pour l'exploitation de la plateforme.",
      ],
    },
    {
      id: "contact",
      label: "Contact",
      title: "Nous contacter",
      paragraphs: [
        `Pour toute demande éditoriale, commerciale ou générale concernant ${AUTHOR.name}, écrivez à ${CONTACT_EMAILS.company}.`,
        `Pour contacter directement ${AUTHOR_NAME} : ${CONTACT_EMAILS.author}.`,
        `Pour l'assistance technique de la plateforme : ${CONTACT_EMAILS.support}.`,
      ],
    },
    {
      id: "services",
      label: "Services",
      title: "Ce que la plateforme offre",
      paragraphs: [
        "Catalogue numérique structuré par catégories avec achat simple via Mobile Money (MTN et Airtel).",
        "Lecture en ligne sécurisée et mode hors ligne après première ouverture des livres sur votre appareil.",
        "Commande possible de versions physiques via WhatsApp pour les lecteurs qui souhaitent des exemplaires papier.",
      ],
    },
    {
      id: "engagements",
      label: "Engagements",
      title: "Qualité, accessibilité et transparence",
      paragraphs: [
        "Nous mettons l'accent sur des contenus à forte valeur intellectuelle, accessibles au public congolais et francophone.",
        "Nous améliorons continuellement la plateforme pour faciliter l'accès à la lecture, y compris sur téléphone.",
        "Nos prix et modalités d'accès sont clairement affichés avant tout paiement.",
      ],
    },
  ],
} as const;
