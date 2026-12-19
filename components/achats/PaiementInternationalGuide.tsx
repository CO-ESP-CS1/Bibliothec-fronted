"use client";

import { Button } from "@/components/ui/Button";
import { useState } from "react";

const ETAPES_AVANT_COMMANDE = [
  {
    titre: "1. Confirmer la commande ici",
    detail:
      "Cliquez sur « Confirmer la commande ». Aucun paiement en ligne n’est débité : vous réservez simplement le livre en attente de virement.",
  },
  {
    titre: "2. Ouvrir votre banque ou application",
    detail:
      "Utilisez l’app ou le site de votre banque, ou un service de transfert international (Wise, Revolut, PayPal, Western Union, etc.) selon ce que vous avez l’habitude d’utiliser.",
  },
  {
    titre: "3. Créer un virement vers nos coordonnées",
    detail:
      "Saisissez le bénéficiaire, l’IBAN, le code BIC/SWIFT et le montant indiqués sur cette page. Vérifiez chaque champ avant de valider — une erreur peut retarder la validation.",
  },
  {
    titre: "4. Indiquer la référence dans le libellé",
    detail:
      "Copiez la référence de commande (BIBLIOTHEC-…) dans le motif ou la description du virement. Elle nous permet d’associer votre paiement à votre commande.",
  },
  {
    titre: "5. Envoyer votre preuve sur le site",
    detail:
      "Une fois le virement effectué, revenez sur le site et cliquez sur « J’ai payé — soumettre la preuve » (ou « Paiements en attente »). Indiquez la référence bancaire, la banque utilisée, le montant, la date et joignez 1 ou 2 captures ou un PDF (max. 2 fichiers).",
  },
  {
    titre: "6. Attendre la validation (≈ 24 h)",
    detail:
      "Notre équipe vérifie le virement sur le compte. Vous recevrez une notification sur le site (icône cloche). Le livre apparaîtra dans « Ma bibliothèque » dès validation.",
  },
];

const ETAPES_APRES_COMMANDE = [
  {
    titre: "1. Effectuer le virement",
    detail:
      "Depuis votre banque ou application (Wise, Revolut, etc.), envoyez le montant exact vers l’IBAN et le BIC indiqués ci-dessous, au nom du bénéficiaire affiché.",
  },
  {
    titre: "2. Mentionner la référence",
    detail:
      "Collez la référence de commande dans le libellé du virement. Sans elle, le traitement peut prendre plus de temps.",
  },
  {
    titre: "3. Soumettre la preuve",
    detail:
      "Après le virement, cliquez sur « J’ai payé — soumettre la preuve ». Renseignez numéro de transaction, banque, montant envoyé, devise et date, puis ajoutez une capture d’écran ou un reçu PDF.",
  },
  {
    titre: "4. Suivre la validation",
    detail:
      "Délai habituel : 24 h. Consultez « Paiements en attente » ou vos notifications. Aucune autre action n’est requise de votre côté.",
  },
];

interface PaiementInternationalGuideModalProps {
  open: boolean;
  onClose: () => void;
  /** Avant confirmation de commande (modale d’achat) */
  avantCommande?: boolean;
  referenceCommande?: string;
}

export function PaiementInternationalGuideModal({
  open,
  onClose,
  avantCommande = false,
  referenceCommande,
}: PaiementInternationalGuideModalProps) {
  if (!open) return null;

  const etapes = avantCommande ? ETAPES_AVANT_COMMANDE : ETAPES_APRES_COMMANDE;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-card rounded-2xl shadow-xl w-full max-w-md max-h-[85vh] overflow-y-auto p-6 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-paiement-title"
      >
        <h2
          id="guide-paiement-title"
          className="font-serif text-xl font-semibold text-primary pr-8"
        >
          Comment payer depuis l&apos;étranger ?
        </h2>
        <p className="text-sm text-muted mt-2 mb-4">
          Paiement par virement bancaire international — pas de carte sur ce site.
        </p>

        {referenceCommande && (
          <p className="text-sm bg-background/80 border border-border rounded-lg px-3 py-2 mb-4">
            <span className="text-muted">Votre référence : </span>
            <strong className="font-mono text-foreground">{referenceCommande}</strong>
          </p>
        )}

        <ol className="flex flex-col gap-4">
          {etapes.map((e) => (
            <li key={e.titre} className="text-sm">
              <p className="font-medium text-foreground">{e.titre}</p>
              <p className="text-muted mt-1 leading-relaxed">{e.detail}</p>
            </li>
          ))}
        </ol>

        <p className="text-xs text-muted mt-5 border-t border-border pt-4">
          En cas de refus, vous pourrez passer une nouvelle commande. Pour toute question,
          contactez-nous via la page À propos.
        </p>

        <Button type="button" className="w-full mt-5" onClick={onClose}>
          J&apos;ai compris
        </Button>
      </div>
    </div>
  );
}

interface EnSavoirPlusPaiementButtonProps {
  avantCommande?: boolean;
  referenceCommande?: string;
  className?: string;
}

export function EnSavoirPlusPaiementButton({
  avantCommande = false,
  referenceCommande,
  className,
}: EnSavoirPlusPaiementButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "text-sm text-primary hover:underline font-medium text-left w-fit"
        }
      >
        En savoir plus — comment procéder ?
      </button>
      <PaiementInternationalGuideModal
        open={open}
        onClose={() => setOpen(false)}
        avantCommande={avantCommande}
        referenceCommande={referenceCommande}
      />
    </>
  );
}
