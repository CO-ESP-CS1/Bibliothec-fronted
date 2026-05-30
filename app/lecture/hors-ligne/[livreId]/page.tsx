"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { BookReader } from "@/components/reader/BookReader";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth";
import { getOfflineBook, type OfflineBookRecord } from "@/lib/offline-store";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

function LectureOfflineContent() {
  const { user } = useAuth();
  const { livreId } = useParams<{ livreId: string }>();
  const [book, setBook] = useState<OfflineBookRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !livreId) return;
    getOfflineBook(user.id, livreId)
      .then(setBook)
      .finally(() => setLoading(false));
  }, [user, livreId]);

  const loadPdf = useCallback(async () => {
    if (!book) throw new Error("Livre non disponible hors ligne");
    return book.pdfData;
  }, [book]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (!book || !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <Alert variant="warning">
          Ce livre n&apos;est pas enregistré sur cet appareil. Utilisez <strong>Lire</strong> une
          fois en ligne pour le télécharger localement (sans fichier visible dans vos
          téléchargements).
        </Alert>
        <Link href="/bibliotheque" className="mt-4 inline-block">
          <Button variant="secondary">Ma bibliothèque</Button>
        </Link>
      </div>
    );
  }

  return (
    <BookReader
      meta={{
        titre: book.titre,
        format: book.format,
        livreId: book.livreId,
        achatId: book.achatId,
        userId: user.id,
        offlineBadge: true,
        consigne: "Lecture hors ligne — contenu stocké sur cet appareil uniquement.",
      }}
      loadPdf={loadPdf}
    />
  );
}

export default function LectureHorsLignePage() {
  return (
    <Suspense>
      <AuthGuard>
        <LectureOfflineContent />
      </AuthGuard>
    </Suspense>
  );
}
