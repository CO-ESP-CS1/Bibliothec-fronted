"use client";

import { BookDetailView } from "@/components/books/BookDetailView";
import { PurchaseModal } from "@/components/books/PurchaseModal";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { achatsApi, catalogueApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { LivrePublic } from "@/lib/types";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LivreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const isOnline = useOnlineStatus();
  const router = useRouter();
  const [livre, setLivre] = useState<LivrePublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPurchase, setShowPurchase] = useState(false);
  const [possede, setPossede] = useState(false);
  const [checkingOwnership, setCheckingOwnership] = useState(false);

  useEffect(() => {
    if (!id || !isOnline) {
      if (!isOnline) setLoading(false);
      return;
    }
    catalogueApi
      .livre(id)
      .then(setLivre)
      .catch((err) => setError(err instanceof Error ? err.message : "Livre introuvable"))
      .finally(() => setLoading(false));
  }, [id, isOnline]);

  useEffect(() => {
    if (!token || !user || !id || !isOnline) {
      setPossede(false);
      return;
    }
    setCheckingOwnership(true);
    achatsApi
      .bibliotheque(token)
      .then((items) => setPossede(items.some((item) => item.livre.id === id)))
      .catch(() => setPossede(false))
      .finally(() => setCheckingOwnership(false));
  }, [token, user, id, isOnline]);

  function handleAcheter() {
    if (!isOnline) return;
    if (!user) {
      router.push(`/connexion?redirect=/livres/${id}`);
      return;
    }
    setShowPurchase(true);
  }

  function handleLire() {
    router.push("/bibliotheque");
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <Alert variant="warning">
          Cette page nécessite une connexion internet. Accédez à vos livres téléchargés dans Ma
          bibliothèque.
        </Alert>
        {user ? (
          <Link href="/bibliotheque" className="mt-4 inline-block">
            <Button>Ma bibliothèque</Button>
          </Link>
        ) : (
          <Link href="/" className="mt-4 inline-block">
            <Button variant="secondary">Retour à l&apos;accueil</Button>
          </Link>
        )}
      </div>
    );
  }

  if (error || !livre) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <Alert variant="error">{error || "Livre introuvable"}</Alert>
        <Link href="/" className="mt-4 inline-block">
          <Button variant="secondary">Retour au catalogue</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <BookDetailView
        livre={livre}
        possede={possede}
        checkingOwnership={checkingOwnership}
        isLoggedIn={!!user}
        onAcheter={handleAcheter}
        onLire={handleLire}
      />

      {showPurchase && (
        <PurchaseModal livre={livre} onClose={() => setShowPurchase(false)} />
      )}
    </>
  );
}
