"use client";

import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import Link from "next/link";
import { Alert } from "./Alert";
import { Button } from "./Button";

export function OfflineBanner({
  variant = "home",
  className,
}: {
  variant?: "home" | "compact";
  className?: string;
}) {
  const isOnline = useOnlineStatus();
  const { user } = useAuth();

  if (isOnline) return null;

  if (variant === "compact") {
    return (
      <div
        className={`bg-amber-500 text-white text-center text-xs sm:text-sm py-1.5 px-4 ${className ?? ""}`}
      >
        Mode hors ligne — certaines fonctionnalités sont indisponibles
      </div>
    );
  }

  return (
    <Alert variant="warning" className={className}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="font-medium">Vous êtes en mode hors ligne</p>
          <p className="mt-1 text-amber-900/80">
            Le catalogue et les achats nécessitent une connexion internet. Après une
            première visite en ligne, l&apos;application reste accessible : vos livres
            enregistrés sur cet appareil sont disponibles dans Ma bibliothèque.
          </p>
        </div>
        {user && (
          <Link href="/bibliotheque" className="shrink-0">
            <Button size="sm" variant="secondary" className="w-full sm:w-auto bg-white">
              Ouvrir Ma bibliothèque
            </Button>
          </Link>
        )}
      </div>
    </Alert>
  );
}
