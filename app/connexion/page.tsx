"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/lib/api-errors";
import { validateEmail, validatePassword } from "@/lib/auth-validation";
import { authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function ConnexionForm() {
  const { login, user } = useAuth();
  const isOnline = useOnlineStatus();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [seSouvenir, setSeSouvenir] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace(redirect);
  }, [user, router, redirect]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isOnline) {
      setError("La connexion nécessite une connexion internet.");
      return;
    }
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
      setError(getErrorMessage(err, "Connexion impossible. Réessayez."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-card rounded-2xl border border-border shadow-sm p-8 animate-fade-in">
        <h1 className="font-serif text-2xl font-bold text-center mb-2">Connexion</h1>
        <p className="text-sm text-muted text-center mb-8">
          Accédez à votre bibliothèque personnelle
        </p>

        {!isOnline && (
          <Alert variant="warning" className="mb-4">
            Mode hors ligne — reconnectez-vous à internet pour vous connecter. Si vous étiez déjà
            connecté, retournez à Ma bibliothèque.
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
          />
          <Input
            label="Mot de passe"
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
            minLength={8}
            autoComplete="current-password"
          />

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={seSouvenir}
              onChange={(e) => setSeSouvenir(e.target.checked)}
              className="size-4 rounded border-border text-primary focus:ring-primary/30"
            />
            <span className="text-sm text-muted">Se souvenir de moi</span>
          </label>

          {error && <Alert variant="error">{error}</Alert>}

          <Button type="submit" loading={loading} disabled={!isOnline} className="w-full mt-2">
            Se connecter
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
  );
}

export default function ConnexionPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24">Chargement...</div>}>
      <ConnexionForm />
    </Suspense>
  );
}
