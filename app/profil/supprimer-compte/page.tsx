"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Textarea } from "@/components/ui/Textarea";
import { authApi } from "@/lib/api";
import { getErrorMessage } from "@/lib/api-errors";
import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";

const MOTIF_MIN = 10;

const CONSEQUENCES = [
  {
    title: "Perte d’accès immédiate",
    detail:
      "Vous serez déconnecté et ne pourrez plus vous connecter avec ce compte. Tous les appareils où vous étiez connecté perdront l’accès.",
  },
  {
    title: "Bibliothèque et achats",
    detail:
      "Vous n’aurez plus accès à vos livres, à l’historique de vos commandes ni aux liens de lecture depuis l’application.",
  },
  {
    title: "Lecture en cours",
    detail:
      "Toute lecture en cours sera interrompue et les liens temporaires liés à ce compte ne fonctionneront plus.",
  },
  {
    title: "Paiements en attente",
    detail:
      "Les commandes ou justificatifs encore en cours de traitement ne seront plus consultables depuis votre espace. Finalisez-les avant de continuer si nécessaire.",
  },
  {
    title: "Notifications et préférences",
    detail:
      "Vos alertes, messages et réglages personnels disparaîtront de votre espace.",
  },
  {
    title: "Décision définitive",
    detail:
      "Une fois la suppression confirmée, vous ne pourrez plus revenir en arrière depuis l’application.",
  },
  {
    title: "Réinscription",
    detail:
      "Vous pourrez vous inscrire à nouveau avec la même adresse e-mail pour ouvrir un nouvel espace personnel.",
  },
] as const;

function getMotifError(motif: string): string {
  const trimmed = motif.trim();
  if (!trimmed) {
    return "Veuillez indiquer le motif de votre suppression.";
  }
  if (trimmed.length < MOTIF_MIN) {
    return `Le motif doit contenir au moins ${MOTIF_MIN} caractères.`;
  }
  return "";
}

function SupprimerCompteContent() {
  const { user, token, logout } = useAuth();
  const isOnline = useOnlineStatus();
  const router = useRouter();
  const [motif, setMotif] = useState("");
  const [motifError, setMotifError] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!user) return null;

  if (user.role !== "USER") {
    return (
      <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
        <Link
          href="/profil"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-6"
        >
          <span aria-hidden>←</span>
          Retour au profil
        </Link>
        <Alert variant="info">
          La suppression de compte depuis l’application n’est pas disponible pour les comptes
          administrateur.
        </Alert>
      </div>
    );
  }

  const motifValide = motif.trim().length >= MOTIF_MIN;

  function handleDemandeSuppression() {
    const err = getMotifError(motif);
    if (err) {
      setMotifError(err);
      return;
    }
    setMotifError(null);
    setDeleteConfirmOpen(true);
  }

  async function handleSupprimerCompte() {
    if (!token || !motifValide) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      await authApi.supprimerCompte(token, { motif: motif.trim() });
      logout();
      router.replace("/connexion?compteSupprime=1");
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, "Impossible de supprimer le compte pour le moment."),
      );
      setDeleteConfirmOpen(false);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
      <Link
        href="/profil"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-6"
      >
        <span aria-hidden>←</span>
        Retour au profil
      </Link>

      <h1 className="font-serif text-3xl font-bold text-primary mb-2">Supprimer mon compte</h1>
      <p className="text-sm text-muted mb-8 leading-relaxed">
        Avant de continuer, prenez connaissance des conséquences sur votre accès et votre espace
        personnel sur Bibliothèc.
      </p>

      {!isOnline && (
        <Alert variant="warning" className="mb-6">
          Une connexion internet est requise pour supprimer votre compte.
        </Alert>
      )}

      <section
        className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 mb-6"
        aria-labelledby="implications-title"
      >
        <h2 id="implications-title" className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
          Implications et conséquences
        </h2>
        <p className="text-sm text-amber-900/80 dark:text-amber-100/80 mb-5 leading-relaxed">
          En supprimant votre compte, vous acceptez les points suivants. Prenez le temps de les
          comprendre avant de confirmer.
        </p>
        <ul className="space-y-4">
          {CONSEQUENCES.map((item) => (
            <li key={item.title} className="flex gap-3 text-sm">
              <span
                className="mt-0.5 shrink-0 size-5 rounded-full bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 flex items-center justify-center text-xs font-bold"
                aria-hidden
              >
                !
              </span>
              <div>
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="text-muted mt-0.5 leading-relaxed">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-card rounded-2xl border border-red-200 p-6 shadow-sm">
        <h2 className="font-semibold text-red-700 mb-1">Confirmer la suppression</h2>
        <p className="text-sm text-muted mb-4 leading-relaxed">
          Indiquez brièvement la raison de votre départ pour nous aider à améliorer l’expérience.
        </p>

        <Textarea
          label="Motif de suppression"
          placeholder="Ex. : je n’utilise plus la plateforme, problème de paiement, autre…"
          value={motif}
          onChange={(e) => {
            const value = e.target.value;
            setMotif(value);
            if (motifError && !getMotifError(value)) {
              setMotifError(null);
            }
          }}
          error={motifError ?? undefined}
          disabled={!isOnline || deleteLoading}
          maxLength={500}
          rows={4}
          required
        />

        {deleteError && (
          <Alert variant="error" className="mt-4">
            {deleteError}
          </Alert>
        )}

        <Button
          type="button"
          variant="danger"
          className="w-full mt-4"
          disabled={!isOnline || deleteLoading}
          onClick={handleDemandeSuppression}
        >
          Supprimer mon compte
        </Button>
      </section>

      <ConfirmModal
        open={deleteConfirmOpen}
        title="Êtes-vous sûr de vouloir continuer ?"
        description="Votre compte sera supprimé et vous serez déconnecté. Cette action ne peut pas être annulée depuis l’application."
        confirmLabel="Oui, supprimer"
        cancelLabel="Non"
        variant="danger"
        loading={deleteLoading}
        onConfirm={handleSupprimerCompte}
        onCancel={() => !deleteLoading && setDeleteConfirmOpen(false)}
      />
    </div>
  );
}

export default function SupprimerComptePage() {
  return (
    <Suspense>
      <AuthGuard>
        <SupprimerCompteContent />
      </AuthGuard>
    </Suspense>
  );
}
