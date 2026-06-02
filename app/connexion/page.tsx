"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { InfoModal } from "@/components/ui/InfoModal";
import { Input } from "@/components/ui/Input";
import { ApiError, authApi } from "@/lib/api";
import { getErrorMessage } from "@/lib/api-errors";
import { useAuth } from "@/lib/auth";
import { validateEmail, validatePassword } from "@/lib/auth-validation";
import { useOnlineStatus } from "@/lib/use-online-status";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min <= 0) return `${sec} s`;
  return `${min} min ${sec.toString().padStart(2, "0")} s`;
}

function SecurityInfoLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-primary font-medium hover:underline"
    >
      En savoir plus
    </button>
  );
}

function ConnexionForm() {
  const { login, user } = useAuth();
  const isOnline = useOnlineStatus();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";
  const compteSupprime = searchParams.get("compteSupprime") === "1";

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [seSouvenir, setSeSouvenir] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [lockedUntil, setLockedUntil] = useState<string | null>(null);
  const [securityInfoOpen, setSecurityInfoOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const isLocked =
    lockedUntil !== null && new Date(lockedUntil).getTime() > now;

  useEffect(() => {
    if (user) router.replace(redirect);
  }, [user, router, redirect]);

  useEffect(() => {
    if (!isLocked) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isLocked]);

  useEffect(() => {
    if (lockedUntil && new Date(lockedUntil).getTime() <= now) {
      setLockedUntil(null);
      setError("");
    }
  }, [lockedUntil, now]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isOnline) {
      setError("La connexion nécessite une connexion internet.");
      return;
    }
    if (isLocked) return;
    setError("");

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    const passwordError = validatePassword(motDePasse);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.connexion({ email: email.trim(), motDePasse });
      login(res, seSouvenir);
      router.push(redirect);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429 && err.lockedUntil) {
          setLockedUntil(err.lockedUntil);
          setRemainingAttempts(null);
        } else if (err.status === 401 && err.remainingAttempts !== undefined) {
          setRemainingAttempts(err.remainingAttempts);
        }
      }
      setError(getErrorMessage(err, "Connexion impossible. Réessayez."));
    } finally {
      setLoading(false);
    }
  }

  const remainingMs = lockedUntil
    ? new Date(lockedUntil).getTime() - now
    : 0;

  return (
    <>
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="bg-card rounded-2xl border border-border shadow-sm p-8 animate-fade-in">
          <h1 className="font-serif text-2xl font-bold text-center mb-2">Connexion</h1>
          <p className="text-sm text-muted text-center mb-8">
            Accédez à votre bibliothèque personnelle
          </p>

          {compteSupprime && (
            <Alert variant="success" className="mb-4">
              Votre compte a bien été supprimé. Vous pouvez créer un nouveau compte avec la même
              adresse e-mail si vous le souhaitez.
            </Alert>
          )}

          {!isOnline && (
            <Alert variant="warning" className="mb-4">
              Mode hors ligne — reconnectez-vous à internet pour vous connecter. Si vous étiez déjà
              connecté, retournez à Ma bibliothèque.
            </Alert>
          )}

          {isLocked && (
            <Alert variant="warning" className="mb-4">
              <p>Compte temporairement inaccessible.</p>
              <p className="mt-2 text-sm font-medium">
                Réessayez dans {formatRemaining(remainingMs)}.{" "}
                <SecurityInfoLink onClick={() => setSecurityInfoOpen(true)} />
              </p>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={isLocked}
            />
            <Input
              label="Mot de passe"
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
              minLength={8}
              autoComplete="current-password"
              disabled={isLocked}
            />

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={seSouvenir}
                onChange={(e) => setSeSouvenir(e.target.checked)}
                disabled={isLocked}
                className="size-4 rounded border-border text-primary focus:ring-primary/30"
              />
              <span className="text-sm text-muted">Se souvenir de moi</span>
            </label>

            {error && !isLocked && <Alert variant="error">{error}</Alert>}

            {remainingAttempts !== null && remainingAttempts > 0 && !isLocked && (
              <p className="text-xs text-muted">
                {remainingAttempts} tentative{remainingAttempts > 1 ? "s" : ""} restante
                {remainingAttempts > 1 ? "s" : ""}.{" "}
                <SecurityInfoLink onClick={() => setSecurityInfoOpen(true)} />
              </p>
            )}

            <Button
              type="submit"
              loading={loading}
              disabled={!isOnline || isLocked}
              className="w-full mt-2"
            >
              {isLocked ? "Compte bloqué" : "Se connecter"}
            </Button>
          </form>

          <p className="text-sm text-center text-muted mt-6">
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="text-primary font-medium hover:underline">
              S&apos;inscrire
            </Link>
          </p>
        </div>
      </div>

      <InfoModal
        open={securityInfoOpen}
        title="Protection de votre compte"
        onClose={() => setSecurityInfoOpen(false)}
      >
        <p>
          Pour sécuriser votre bibliothèque et vos achats, le nombre de tentatives de connexion
          est limité.
        </p>
        <p>
          Après plusieurs identifiants incorrects, l&apos;accès peut être suspendu temporairement.
          Attendez la fin du délai indiqué avant de réessayer.
        </p>
        <p>
          Si vous avez oublié votre mot de passe, vérifiez vos identifiants ou{" "}
          <Link href="/contacter" className="text-primary hover:underline" onClick={() => setSecurityInfoOpen(false)}>
            contactez-nous
          </Link>
          .
        </p>
      </InfoModal>
    </>
  );
}

export default function ConnexionPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24">Chargement...</div>}>
      <ConnexionForm />
    </Suspense>
  );
}
