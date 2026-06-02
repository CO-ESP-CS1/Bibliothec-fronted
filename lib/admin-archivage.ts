/** Textes partagés — archivage d'un livre (admin). */

export const ARCHIVE_LIVRE_MODAL = {
  title: "Archiver ce livre ?",
  summary:
    "Le livre sera retiré du catalogue public et ne pourra plus être acheté. Les lecteurs qui l'ont déjà payé le conservent dans leur bibliothèque.",
  points: [
    "Disparaît de l'accueil et du catalogue pour les visiteurs",
    "Aucun nouvel achat possible",
    "Les acheteurs existants gardent l'accès à leur exemplaire",
    "Les statistiques de ventes sont conservées",
  ],
  confirmLabel: "Archiver le livre",
  cancelLabel: "Annuler",
  learnMoreLabel: "En savoir plus",
  learnMoreHref: "/admin/livres/archivage",
} as const;

export const ARCHIVE_LIVRE_GUIDE = {
  title: "Archiver un livre : ce qu'il faut savoir",
  intro:
    "L'archivage sert à retirer un titre de la vente sans supprimer les données ni pénaliser les lecteurs qui l'ont déjà acquis. C'est une action réversible côté base (soft delete) : vous pouvez vous appuyer sur l'équipe technique si un titre doit être republié plus tard.",
  reassurance:
    "Vous n'avez rien à craindre en archivant un livre lorsque vous souhaitez simplement qu'il ne soit plus proposé à l'achat.",
  sections: [
    {
      title: "Ce qui change pour le public",
      items: [
        "Le livre n'apparaît plus dans le catalogue ni dans les résultats de recherche.",
        "Sa fiche détail n'est plus accessible depuis le site.",
        "Les nouveaux visiteurs ne peuvent plus l'acheter.",
      ],
    },
    {
      title: "Ce qui ne change pas pour les lecteurs",
      items: [
        "Les personnes ayant déjà payé conservent le livre dans « Ma bibliothèque ».",
        "La lecture en ligne reste disponible pour ces acheteurs.",
        "Les téléchargements hors ligne déjà enregistrés sur leur appareil restent utilisables.",
      ],
    },
    {
      title: "Ce qui est conservé côté administration",
      items: [
        "L'historique des ventes et le nombre d'achats restent visibles dans l'espace admin.",
        "Le titre passe au statut « Archivé » dans la liste des livres.",
        "Aucune suppression brutale des fichiers (PDF, couverture) n'est effectuée.",
      ],
    },
    {
      title: "Republier un livre archivé",
      items: [
        "Dans Administration → Livres, filtrez par « Archivés ».",
        "Cliquez sur « Désarchiver » : le titre redevient publié et réapparaît dans le catalogue.",
        "Les acheteurs existants n'ont jamais perdu l'accès pendant l'archivage.",
      ],
    },
    {
      title: "Quand archiver ?",
      items: [
        "Épuisement temporaire ou retrait éditorial d'un ouvrage.",
        "Remplacement par une nouvelle édition ou un autre format.",
        "Erreur de publication en attendant une correction.",
      ],
    },
  ],
} as const;
