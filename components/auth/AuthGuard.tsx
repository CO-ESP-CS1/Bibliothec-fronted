"use client";

import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
import Link from "next/link";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const isOnline = useOnlineStatus();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!loading && !user && isOnline) {
      const redirect = searchParams.get("redirect") ?? window.location.pathname;
      router.replace(`/connexion?redirect=${encodeURIComponent(redirect)}`);
    }
  }, [loading, user, isOnline, router, searchParams]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (!user) {
    if (!isOnline) {
      return (
        <div className="max-w-lg mx-auto px-4 py-16">
          <Alert variant="warning">
            <p className="font-medium">Connexion requise</p>
            <p className="mt-2">
              Connectez-vous au moins une fois en ligne avec « Se souvenir de moi » pour
              accéder à Ma bibliothèque hors connexion.
            </p>
          </Alert>
          <Link href="/connexion" className="mt-4 inline-block">
            <Button variant="secondary">Page de connexion</Button>
          </Link>
        </div>
      );
    }
    return null;
  }

  return <>{children}</>;
}
