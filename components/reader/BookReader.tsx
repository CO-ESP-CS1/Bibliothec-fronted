"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useFullscreen } from "@/lib/use-fullscreen";
import { saveOfflineBook } from "@/lib/offline-store";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PdfViewer } from "./PdfViewer";

export interface BookReaderMeta {
  titre: string;
  format: string;
  livreId: string;
  achatId: string;
  userId: string;
  consigne?: string;
  offlineBadge?: boolean;
}

interface BookReaderProps {
  meta: BookReaderMeta;
  /** URL signée Cloudinary — lecture en ligne directe dans le navigateur */
  streamUrl?: string;
  /** Chargement binaire (hors ligne ou cache) */
  loadPdf?: () => Promise<ArrayBuffer>;
  backHref?: string;
}

export function BookReader({
  meta,
  streamUrl,
  loadPdf,
  backHref = "/bibliotheque",
}: BookReaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, toggleFullscreen, exitFullscreen } = useFullscreen(containerRef);
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [loading, setLoading] = useState(!streamUrl);
  const [caching, setCaching] = useState(false);
  const [cached, setCached] = useState(false);
  const [error, setError] = useState("");
  // Valeurs simples : `meta` est recréé à chaque rendu du parent et relancerait le chargement.
  const { titre, format, livreId, achatId, userId } = meta;

  const canShowPdf =
    meta.format === "PDF" &&
    !error &&
    (streamUrl || pdfData) &&
    (!loading || !!streamUrl);

  useEffect(() => {
    if (!loadPdf) {
      if (!streamUrl) setLoading(false);
      return;
    }

    let cancelled = false;

    async function run() {
      if (!loadPdf) return;
      if (!streamUrl) setLoading(true);
      setError("");

      try {
        const buffer = await loadPdf();
        if (cancelled) return;
        const pdfCopy = buffer.slice(0);
        setPdfData(pdfCopy);

        if (format === "PDF") {
          setCaching(true);
          try {
            await saveOfflineBook({
              userId,
              livreId,
              achatId,
              titre,
              format,
              pdfData: buffer.slice(0),
            });
            setCached(true);
          } catch {
            /* quota */
          } finally {
            setCaching(false);
          }
        }
      } catch (e) {
        if (!cancelled && !streamUrl) {
          setError(e instanceof Error ? e.message : "Impossible de charger le livre");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [loadPdf, streamUrl, titre, format, livreId, achatId, userId]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col bg-background",
        isFullscreen
          ? "fixed inset-0 z-[100] w-screen h-[100dvh] max-h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          : "h-[calc(100dvh-4rem)]",
      )}
    >
      <div className="bg-card border-b border-border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h1 className="font-serif text-lg font-semibold truncate">{meta.titre}</h1>
          <p className="text-xs text-muted flex flex-wrap gap-2 items-center">
            <span>{meta.format}</span>
            {meta.offlineBadge && (
              <span className="inline-flex px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                Hors ligne
              </span>
            )}
            {caching && <span>Enregistrement local…</span>}
            {cached && !meta.offlineBadge && (
              <span className="text-emerald-700">Disponible hors ligne</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {canShowPdf && (
            <Button variant="secondary" size="sm" type="button" onClick={toggleFullscreen}>
              {isFullscreen ? "Quitter plein écran" : "Plein écran"}
            </Button>
          )}
          {!isFullscreen && (
            <Link href={backHref}>
              <Button variant="ghost" size="sm">
                Retour
              </Button>
            </Link>
          )}
          {isFullscreen && (
            <Button variant="ghost" size="sm" type="button" onClick={exitFullscreen}>
              Fermer
            </Button>
          )}
        </div>
      </div>

      {meta.consigne &&
        !isFullscreen &&
        !/lectureUrl|téléchargement direct|lecteur PDF intégré/i.test(meta.consigne) && (
          <Alert variant="info" className="mx-4 mt-3 shrink-0 text-xs">
            {meta.consigne}
          </Alert>
        )}

      <div
        className={cn(
          "flex-1 min-h-0 flex flex-col",
          isFullscreen ? "p-2" : "p-4 min-h-[400px]",
        )}
      >
        {loading && !streamUrl && (
          <div className="flex flex-col items-center justify-center flex-1 gap-3 text-muted">
            <Spinner className="size-10" />
            <p className="text-sm">Chargement du livre…</p>
          </div>
        )}
        {error && !streamUrl && !loading && (
          <div className="max-w-md mx-auto">
            <Alert variant="error">{error}</Alert>
          </div>
        )}
        {canShowPdf && (
          <div className="flex-1 min-h-0 w-full">
            {streamUrl ? (
              <PdfViewer streamUrl={streamUrl} fullscreen={isFullscreen} />
            ) : (
              pdfData && (
                <PdfViewer data={pdfData} fullscreen={isFullscreen} />
              )
            )}
          </div>
        )}
        {pdfData && meta.format !== "PDF" && !loading && (
          <Alert variant="warning">
            Format {meta.format} : lecture intégrée limitée au PDF pour le moment.
          </Alert>
        )}
      </div>
    </div>
  );
}
