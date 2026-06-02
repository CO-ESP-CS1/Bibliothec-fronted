"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { BookCover } from "@/components/books/BookCover";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { achatsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AchatExterneEnAttente } from "@/lib/types";
import { formatDateShort, formatPrix, statutColor, statutLabel } from "@/lib/utils";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";

function PaiementsEnAttenteContent() {
  const { token } = useAuth();
  const [achats, setAchats] = useState<AchatExterneEnAttente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    achatsApi
      .externesEnAttente(token)
      .then(setAchats)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erreur de chargement"),
      )
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
      <h1 className="font-serif text-2xl font-bold text-primary mb-2">
        Paiements internationaux en attente
      </h1>
      <p className="text-sm text-muted mb-6">
        Virements manuels uniquement — pas les achats Mobile Money.
      </p>

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}

      {achats.length === 0 ? (
        <Alert variant="info">Aucun paiement international en cours.</Alert>
      ) : (
        <ul className="flex flex-col gap-4">
          {achats.map((a) => (
            <li
              key={a.id}
              className="bg-card rounded-2xl border border-border p-4 shadow-sm flex gap-4"
            >
              <div className="w-16 shrink-0">
                <BookCover
                  src={a.livre.couvertureUrl}
                  alt={a.livre.titre}
                  variant="card"
                  wrapClassName="rounded-lg"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-serif font-semibold truncate">{a.livre.titre}</h2>
                <p className="text-sm text-primary font-medium">
                  {formatPrix(a.montant, a.devise)}
                </p>
                <p className="text-xs text-muted mt-1">
                  {formatDateShort(a.createdAt)}
                </p>
                <Badge className={`mt-2 ${statutColor(a.statut)}`}>
                  {statutLabel(a.statut)}
                </Badge>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/achats/${a.id}`}>
                    <Button size="sm" variant="secondary">
                      Détails
                    </Button>
                  </Link>
                  {a.statut === "EN_ATTENTE" && !a.preuveSoumise && (
                    <Link href={`/achats/${a.id}/preuve`}>
                      <Button size="sm">Soumettre preuve</Button>
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link href="/" className="inline-block mt-8">
        <Button variant="ghost">Retour au catalogue</Button>
      </Link>
    </div>
  );
}

export default function PaiementsEnAttentePage() {
  return (
    <Suspense>
      <AuthGuard>
        <PaiementsEnAttenteContent />
      </AuthGuard>
    </Suspense>
  );
}
