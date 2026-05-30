"use client";

import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Spinner } from "../ui/Spinner";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/connexion?redirect=/admin");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <Alert variant="error">
          Accès réservé aux administrateurs.
        </Alert>
        <Link href="/" className="mt-4 inline-block">
          <Button variant="secondary">Retour au catalogue</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
