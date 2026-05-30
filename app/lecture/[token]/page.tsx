"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { BookReader } from "@/components/reader/BookReader";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { lectureApi, lectureFichierUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fetchPdfBuffer } from "@/lib/fetch-pdf";
import type { AccesLectureResponse } from "@/lib/types";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

function LectureOnlineContent() {
  const { token: authToken, user } = useAuth();
  const { token: lectureToken } = useParams<{ token: string }>();
  const searchParams = useSearchParams();
  const achatId = searchParams.get("achatId") ?? "";
  const [acces, setAcces] = useState<AccesLectureResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authToken || !lectureToken) return;
    lectureApi
      .acces(authToken, lectureToken)
      .then(setAcces)
      .catch((err) => setError(err instanceof Error ? err.message : "Accès refusé"))
      .finally(() => setLoading(false));
  }, [authToken, lectureToken]);

  const loadPdf = useCallback(async () => {
    if (!authToken || !lectureToken) throw new Error("Session ou lien invalide");
    return fetchPdfBuffer(lectureFichierUrl(lectureToken), {
      token: authToken,
      format: acces?.format,
    });
  }, [authToken, lectureToken, acces?.format]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (error || !acces || !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <Alert variant="error">{error || "Lien invalide ou expiré"}</Alert>
        <Link href="/bibliotheque" className="mt-4 inline-block">
          <Button variant="secondary">Ma bibliothèque</Button>
        </Link>
      </div>
    );
  }

  return (
    <BookReader
      meta={{
        titre: acces.titre,
        format: acces.format,
        livreId: acces.livreId,
        achatId: achatId || acces.livreId,
        userId: user.id,
      }}
      loadPdf={loadPdf}
    />
  );
}

export default function LecturePage() {
  return (
    <Suspense>
      <AuthGuard>
        <LectureOnlineContent />
      </AuthGuard>
    </Suspense>
  );
}
