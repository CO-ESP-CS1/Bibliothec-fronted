"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { notificationsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Notification } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function NotificationsContent() {
  const { token } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    notificationsApi
      .lister(token)
      .then(setItems)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erreur"),
      )
      .finally(() => setLoading(false));
  }, [token]);

  async function marquerToutes() {
    if (!token) return;
    await notificationsApi.marquerToutesLues(token);
    setItems((prev) => prev.map((n) => ({ ...n, lu: true })));
  }

  async function openNotif(n: Notification) {
    if (!token) return;
    if (!n.lu) {
      await notificationsApi.marquerLue(token, n.id);
      setItems((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, lu: true } : x)),
      );
    }
    if (n.lien) router.push(n.lien);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl font-bold text-primary">Notifications</h1>
        {items.some((n) => !n.lu) && (
          <Button variant="ghost" size="sm" onClick={marquerToutes}>
            Tout marquer lu
          </Button>
        )}
      </div>

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}

      {items.length === 0 ? (
        <Alert variant="info">Aucune notification pour le moment.</Alert>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((n) => (
            <li
              key={n.id}
              className={`rounded-2xl border transition-colors ${
                n.lu
                  ? "border-border bg-card"
                  : "border-primary/30 bg-primary/5"
              }`}
            >
              <button
                type="button"
                onClick={() => openNotif(n)}
                className="w-full text-left p-4"
              >
                <p className="font-medium text-foreground">{n.titre}</p>
                <p className="text-sm text-muted mt-1">{n.message}</p>
                <p className="text-xs text-muted mt-2">
                  {formatDateShort(n.createdAt)}
                </p>
              </button>
              {n.type === "PAIEMENT_REFUSE" && (
                <div className="px-4 pb-4 -mt-1">
                  <Link
                    href="/contacter"
                    className="inline-flex items-center justify-center gap-2 font-medium transition-colors px-3 py-1.5 text-sm rounded-lg bg-card text-foreground border border-border hover:border-primary/35 hover:text-primary shadow-sm"
                  >
                    Nous contacter
                  </Link>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/"
        className="inline-flex items-center justify-center gap-2 font-medium transition-colors px-4 py-2 text-sm rounded-xl text-foreground hover:bg-primary/10 hover:text-primary mt-8"
      >
        Accueil
      </Link>
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense>
      <AuthGuard>
        <NotificationsContent />
      </AuthGuard>
    </Suspense>
  );
}
