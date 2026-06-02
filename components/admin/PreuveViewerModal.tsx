"use client";

import { PreuvePdfPreview } from "@/components/admin/PreuvePdfPreview";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  isPreuvePdf,
  openPreuveOnDevice,
  preuveDownloadFilename,
  preuveViewUrl,
} from "@/lib/preuve-url";
import { useState } from "react";

type PreuveViewerModalProps = {
  open: boolean;
  url: string;
  label: string;
  onClose: () => void;
};

export function PreuveViewerModal({
  open,
  url,
  label,
  onClose,
}: PreuveViewerModalProps) {
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState("");

  if (!open || !url) return null;

  const viewUrl = preuveViewUrl(url);
  const isPdf = isPreuvePdf(url);
  const downloadName = preuveDownloadFilename(label, isPdf);

  async function handleOpenOnDevice() {
    setOpening(true);
    setOpenError("");
    try {
      await openPreuveOnDevice(url, downloadName);
    } catch (err) {
      setOpenError(
        err instanceof Error ? err.message : "Impossible d'ouvrir le fichier",
      );
    } finally {
      setOpening(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-card rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-4xl max-h-[92vh] flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="preuve-viewer-title"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border shrink-0">
          <h2
            id="preuve-viewer-title"
            className="font-serif text-lg font-semibold text-foreground truncate"
          >
            {label}
          </h2>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Fermer
          </Button>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden p-3 sm:p-4">
          {isPdf ? (
            <div className="h-[min(70vh,600px)] w-full">
              <PreuvePdfPreview url={url} />
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[40vh] max-h-[70vh] overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={viewUrl}
                alt={label}
                className="max-w-full max-h-[70vh] object-contain rounded-lg"
              />
            </div>
          )}
        </div>

        {openError && (
          <div className="px-4 pb-2">
            <Alert variant="error">{openError}</Alert>
          </div>
        )}

        <div className="flex flex-wrap gap-2 px-4 py-3 border-t border-border shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={opening}
            onClick={handleOpenOnDevice}
          >
            Ouvrir sur l&apos;appareil
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Retour
          </Button>
        </div>
      </div>
    </div>
  );
}
