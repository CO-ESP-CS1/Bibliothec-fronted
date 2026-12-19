"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getErrorMessage, PASSWORD_MIN_LENGTH } from "@/lib/api-errors";
import { validatePassword } from "@/lib/auth-validation";
import { authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import Link from "next/link";
import { Suspense, useState } from "react";

function MotDePasseContent() {
  const { token, login } = useAuth();
  const isOnline = useOnlineStatus();

  const [ancien, setAncien] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !isOnline) return;

    setError("");

    const ancienError = validatePassword(ancien, {
      label: "Le mot de passe actuel",
    });
    if (ancienError) {
      setError(ancienError);
      return;
    }

    const nouveauError = validatePassword(nouveau, {
      label: "Le nouveau mot de passe",
    });
    if (nouveauError) {
      setError(nouveauError);
      return;
    }

    if (ancien === nouveau) {
      setError("Le nouveau mot de passe doit être différent de l'actuel.");
      return;
    }

    if (nouveau !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.changerMotDePasse(token, {
        ancienMotDePasse: ancien,
        nouveauMotDePasse: nouveau,
      });
      // Le serveur invalide les anciennes sessions et renvoie un nouveau jeton.
      if (res.accessToken && res.utilisateur) {
        const remember = localStorage.getItem("bibliothec_remember") !== "false";
        login({ accessToken: res.accessToken, utilisateur: res.utilisateur }, remember);
      }
      setSuccess(true);
      setAncien("");
      setNouveau("");
      setConfirmation("");
    } catch (err) {
      setError(getErrorMessage(err, "Impossible de modifier le mot de passe."));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="bg-card rounded-2xl border border-border shadow-sm p-8 text-center animate-fade-in">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-2xl">
            ✓
          </div>
          <h1 className="font-serif text-2xl font-bold text-primary mb-2">
            Mot de passe mis à jour
          </h1>
          <p className="text-sm text-muted mb-8">
            Votre nouveau mot de passe est actif. Utilisez-le lors de votre prochaine connexion.
          </p>
          <Link href="/profil">
            <Button className="w-full">Retour au profil</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8 sm:py-12">
      <Link
        href="/profil"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-6"
      >
        <span aria-hidden>←</span>
        Retour au profil
      </Link>

      <div className="bg-card rounded-2xl border border-border shadow-sm p-8 animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="size-6"
              aria-hidden
            >
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="font-serif text-2xl font-bold mb-2">Réinitialiser le mot de passe</h1>
          <p className="text-sm text-muted leading-relaxed">
            Saisissez votre mot de passe actuel, puis choisissez un nouveau mot de passe sécurisé
            d&apos;au moins {PASSWORD_MIN_LENGTH} caractères.
          </p>
        </div>

        {!isOnline && (
          <Alert variant="warning" className="mb-6">
            Cette action nécessite une connexion internet.
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Mot de passe actuel"
            type="password"
            value={ancien}
            onChange={(e) => setAncien(e.target.value)}
            required
            autoComplete="current-password"
            disabled={!isOnline}
          />
          <Input
            label="Nouveau mot de passe"
            type="password"
            value={nouveau}
            onChange={(e) => setNouveau(e.target.value)}
            required
            minLength={PASSWORD_MIN_LENGTH}
            autoComplete="new-password"
            disabled={!isOnline}
          />
          <Input
            label="Confirmer le nouveau mot de passe"
            type="password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            required
            minLength={PASSWORD_MIN_LENGTH}
            autoComplete="new-password"
            disabled={!isOnline}
          />

          {error && <Alert variant="error">{error}</Alert>}

          <Button type="submit" loading={loading} disabled={!isOnline} className="w-full mt-2">
            Enregistrer le nouveau mot de passe
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function MotDePassePage() {
  return (
    <Suspense>
      <AuthGuard>
        <MotDePasseContent />
      </AuthGuard>
    </Suspense>
  );
}
