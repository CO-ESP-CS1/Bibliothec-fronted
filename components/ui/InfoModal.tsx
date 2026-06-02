"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";

type InfoModalProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  closeLabel?: string;
};

export function InfoModal({
  open,
  title,
  children,
  onClose,
  closeLabel = "Compris",
}: InfoModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-card rounded-2xl shadow-xl w-full max-w-sm p-6 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
      >
        <h2 id="info-modal-title" className="font-serif text-xl font-semibold text-foreground">
          {title}
        </h2>
        <div className="mt-3 text-sm text-muted leading-relaxed space-y-3">{children}</div>
        <Button type="button" className="w-full mt-6" onClick={onClose}>
          {closeLabel}
        </Button>
      </div>
    </div>,
    document.body,
  );
}
