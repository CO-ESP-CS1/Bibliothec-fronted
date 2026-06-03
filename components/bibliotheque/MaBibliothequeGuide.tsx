"use client";

import { Button } from "@/components/ui/Button";
import { useState } from "react";

const SECTIONS = [
  {
    titre: "Vos livres achetés",
    detail:
      "Chaque ouvrage payé et validé apparaît ici. Vous pouvez le relire à tout moment tant que votre compte est actif.",
  },
  {
    titre: "Lire en ligne",
    detail:
      "Avec une connexion internet, cliquez sur « Lire » : le livre s’ouvre dans votre navigateur. C’est la façon la plus simple de commencer une lecture.",
  },
  {
    titre: "Lire sans connexion",
    detail:
      "Ouvrez un livre au moins une fois en étant connecté à internet. L’application l’enregistre alors sur votre appareil (téléphone, tablette ou ordinateur). Ensuite, vous pourrez le rouvrir même sans réseau, depuis cette même page.",
  },
  {
    titre: "Où retrouver mes livres hors ligne ?",
    detail:
      "Si vous n’avez plus internet, seuls les livres déjà ouverts une première fois en ligne restent accessibles. Ils sont signalés dans la liste ; les autres nécessitent une connexion pour la première ouverture.",
  },
  {
    titre: "Recherche et organisation",
    detail:
      "Utilisez la barre de recherche pour retrouver un titre ou un auteur parmi vos achats. L’ordre affiché correspond à vos livres les plus récents en premier.",
  },
  {
    titre: "Un livre ne s’ouvre pas ?",
    detail:
      "Vérifiez votre connexion pour une première lecture, ou reconnectez-vous à votre compte. Si le problème persiste, contactez-nous via la page Contact en indiquant le titre concerné.",
  },
];

export function EnSavoirPlusBibliothequeButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "text-sm text-primary hover:underline font-medium"
        }
      >
        En savoir plus — comment fonctionne Ma bibliothèque ?
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-card rounded-2xl shadow-xl w-full max-w-lg p-6 animate-fade-in max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-serif text-xl font-semibold mb-2">
              Comment fonctionne Ma bibliothèque ?
            </h2>
            <p className="text-sm text-muted mb-5">
              Tout ce que vous devez savoir pour profiter de vos livres, chez vous ou en déplacement.
            </p>
            <ol className="flex flex-col gap-4 mb-6">
              {SECTIONS.map((section) => (
                <li key={section.titre}>
                  <p className="font-medium text-foreground text-sm">{section.titre}</p>
                  <p className="text-sm text-muted mt-1">{section.detail}</p>
                </li>
              ))}
            </ol>
            <Button type="button" className="w-full" onClick={() => setOpen(false)}>
              Compris
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
