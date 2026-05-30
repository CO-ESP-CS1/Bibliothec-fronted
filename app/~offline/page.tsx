"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useEffect } from "react";

export default function OfflineFallbackPage() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      window.location.replace("/bibliotheque");
    }
  }, [loading, user]);

  if (loading || user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-muted">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16 sm:py-24">
      <div className="text-center mb-8">
        <p className="text-5xl mb-4" aria-hidden>
          📡
        </p>
        <h1 className="font-serif text-2xl font-bold text-primary mb-2">
          Vous êtes hors ligne
        </h1>
        <p className="text-muted">
          Cette page n&apos;est pas disponible sans connexion internet. Si vous vous
          êtes déjà connecté sur cet appareil, ouvrez Ma bibliothèque pour lire vos
          livres téléchargés.
        </p>
      </div>

      <Alert variant="warning" className="mb-6">
        Connectez-vous au moins une fois en ligne avec « Se souvenir de moi » pour
        accéder à votre bibliothèque hors connexion.
      </Alert>

      <div className="flex flex-col gap-3">
        <Link href="/bibliotheque">
          <Button className="w-full">Ouvrir Ma bibliothèque</Button>
        </Link>
        <Link href="/connexion">
          <Button variant="secondary" className="w-full">
            Page de connexion
          </Button>
        </Link>
      </div>
    </div>
  );
}
