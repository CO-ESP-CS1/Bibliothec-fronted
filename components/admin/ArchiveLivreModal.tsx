"use client";

import { Button } from "@/components/ui/Button";
import { ARCHIVE_LIVRE_MODAL } from "@/lib/admin-archivage";
import Link from "next/link";

type ArchiveLivreModalProps = {
  open: boolean;
  livreTitre?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ArchiveLivreModal({
  open,
  livreTitre,
  loading = false,
  onConfirm,
  onCancel,
}: ArchiveLivreModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="bg-card rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-livre-title"
        aria-describedby="archive-livre-desc"
      >
        <h2
          id="archive-livre-title"
          className="font-serif text-xl font-semibold text-foreground"
        >
          {ARCHIVE_LIVRE_MODAL.title}
        </h2>

        {livreTitre && (
          <p className="mt-2 text-sm font-medium text-primary break-words">
            « {livreTitre} »
          </p>
        )}

        <p id="archive-livre-desc" className="mt-3 text-sm text-muted leading-relaxed">
          {ARCHIVE_LIVRE_MODAL.summary}
        </p>

        <ul className="mt-4 space-y-2 text-sm text-muted">
          {ARCHIVE_LIVRE_MODAL.points.map((point) => (
            <li key={point} className="flex gap-2">
              <span className="text-primary shrink-0" aria-hidden>
                ·
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <Link
          href={ARCHIVE_LIVRE_MODAL.learnMoreHref}
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
          onClick={onCancel}
        >
          {ARCHIVE_LIVRE_MODAL.learnMoreLabel}
        </Link>

        <div className="flex gap-3 mt-6">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onCancel}
            disabled={loading}
          >
            {ARCHIVE_LIVRE_MODAL.cancelLabel}
          </Button>
          <Button
            type="button"
            variant="danger"
            className="flex-1"
            onClick={onConfirm}
            loading={loading}
          >
            {ARCHIVE_LIVRE_MODAL.confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
