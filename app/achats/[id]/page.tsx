"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { CoordonneesBancairesCard } from "@/components/achats/CoordonneesBancairesCard";
import { EnSavoirPlusPaiementButton } from "@/components/achats/PaiementInternationalGuide";
import { BookCover } from "@/components/books/BookCover";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { achatsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AchatStatutResponse } from "@/lib/types";
import { formatPrix, statutColor, statutLabel } from "@/lib/utils";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

function AchatStatutContent() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const router = useRouter();
  const [achat, setAchat] = useState<AchatStatutResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [simulating, setSimulating] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    if (!token || !id) return;
    try {
      const data = await achatsApi.statut(token, id);
      setAchat(data);
      return data.statut;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
      return null;
    }
  }, [token, id]);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  useEffect(() => {
    if (!achat || achat.typePaiement !== "INTERNE" || achat.statut !== "EN_ATTENTE") {
      return;
    }

    pollRef.current = setInterval(async () => {
      const statut = await refresh();
      if (statut && statut !== "EN_ATTENTE") {
        if (pollRef.current) clearInterval(pollRef.current);
      }
    }, 3000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [achat?.statut, achat?.typePaiement, refresh]);

  async function handleSimuler() {
    if (!token || !id) return;
    setSimulating(true);
    try {
      await achatsApi.confirmerSimulation(token, id);
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Simulation impossible (PAWAPAY_MODE=simulate requis)",
      );
    } finally {
      setSimulating(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (error && !achat) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <Alert variant="error">{error}</Alert>
        <Link href="/" className="mt-4 inline-block">
          <Button variant="secondary">Catalogue</Button>
        </Link>
      </div>
    );
  }

  if (!achat) return null;

  const isExterne = achat.typePaiement === "EXTERNE";

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
      <h1 className="font-serif text-2xl font-bold text-primary mb-6">
        {isExterne ? "Commande internationale" : "Statut de l'achat"}
      </h1>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm animate-fade-in">
        <div className="flex gap-4 mb-6">
          <div className="w-20 shrink-0">
            <BookCover
              src={achat.livre.couvertureUrl}
              alt={achat.livre.titre}
              variant="detail"
              wrapClassName="rounded-lg"
            />
          </div>
          <div>
            <h2 className="font-serif text-lg font-semibold">{achat.livre.titre}</h2>
            <p className="text-primary font-semibold mt-1">
              {formatPrix(achat.montant, achat.devise)}
            </p>
            <Badge className={`mt-2 ${statutColor(achat.statut)}`}>
              {statutLabel(achat.statut)}
            </Badge>
          </div>
        </div>

        {isExterne && achat.statut === "EN_ATTENTE" && achat.coordonneesBancaires && (
          <>
            <Alert variant="warning" className="mb-4">
              Effectuez le virement puis soumettez votre preuve. Validation sous 24 h en
              moyenne — nous vous tiendrons informé.
            </Alert>
            <CoordonneesBancairesCard
              coords={achat.coordonneesBancaires}
              referenceCommande={achat.referenceCommande}
              montantLabel={`À virer : ${formatPrix(achat.montant, achat.devise)}`}
            />
            <div className="mt-3">
              <EnSavoirPlusPaiementButton
                referenceCommande={achat.referenceCommande}
              />
            </div>
            <Link href={`/achats/${achat.id}/preuve`} className="block mt-4">
              <Button className="w-full">J&apos;ai payé — soumettre la preuve</Button>
            </Link>
          </>
        )}

        {isExterne && achat.statut === "PAIEMENT_SOUMIS" && (
          <Alert variant="info" className="mb-4">
            Preuve reçue. Notre équipe vérifie votre paiement (délai habituel : 24 h).
            Vous serez notifié dès validation.
          </Alert>
        )}

        {!isExterne && achat.statut === "EN_ATTENTE" && (
          <>
            <Alert variant="warning" className="mb-4">
              <span className="animate-pulse-soft">
                En attente de confirmation du paiement Mobile Money...
              </span>
            </Alert>
            <Button
              variant="accent"
              className="w-full mb-2"
              loading={simulating}
              onClick={handleSimuler}
            >
              Simuler le paiement (mode dev)
            </Button>
            <p className="text-xs text-muted text-center">
              Disponible uniquement si PAWAPAY_MODE=simulate sur le backend
            </p>
          </>
        )}

        {achat.statut === "SUCCES" && (
          <Alert variant="success" className="mb-4">
            Paiement confirmé ! Votre livre est disponible dans votre bibliothèque.
          </Alert>
        )}

        {achat.statut === "ECHEC" && (
          <Alert variant="error" className="mb-4">
            {achat.motifRefus ??
              (isExterne
                ? "Le paiement a été refusé. Vous pouvez passer une nouvelle commande."
                : "Le paiement a échoué. Veuillez réessayer.")}
          </Alert>
        )}

        {error && <Alert variant="error" className="mb-4">{error}</Alert>}

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          {achat.statut === "SUCCES" && (
            <Button className="flex-1" onClick={() => router.push("/bibliotheque")}>
              Ma bibliothèque
            </Button>
          )}
          {isExterne && achat.statut === "ECHEC" && (
            <Link href={`/livres/${achat.livre.id}`} className="flex-1">
              <Button className="w-full">Nouvelle commande</Button>
            </Link>
          )}
          <Link href={`/livres/${achat.livre.id}`} className="flex-1">
            <Button variant="secondary" className="w-full">
              Voir le livre
            </Button>
          </Link>
          {isExterne && (
            <Link href="/paiements-en-attente" className="flex-1">
              <Button variant="ghost" className="w-full">
                Mes paiements en attente
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AchatStatutPage() {
  return (
    <Suspense>
      <AuthGuard>
        <AchatStatutContent />
      </AuthGuard>
    </Suspense>
  );
}
