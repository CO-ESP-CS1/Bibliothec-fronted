"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/lib/api-errors";
import {
  validateEmail,
  validatePassword,
  validateRequiredName,
} from "@/lib/auth-validation";
import { authApi } from "@/lib/api";
import { SITE_NAME } from "@/lib/brand";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function InscriptionPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const prenomError = validateRequiredName(prenom, "Le prénom");
    if (prenomError) {
      setError(prenomError);
      return;
    }

    const nomError = validateRequiredName(nom, "Le nom");
    if (nomError) {
      setError(nomError);
      return;
    }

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
      const res = await authApi.inscription({
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: email.trim(),
        motDePasse,
      });
      login(res);
      router.push("/");
    } catch (err) {
      setError(getErrorMessage(err, "Inscription impossible. Réessayez."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-card rounded-2xl border border-border shadow-sm p-8 animate-fade-in">
        <h1 className="font-serif text-2xl font-bold text-center mb-2">Créer un compte</h1>
        <p className="text-sm text-muted text-center mb-8">
          Rejoignez {SITE_NAME} et commencez à lire
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Prénom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
            <Input
              label="Nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Mot de passe"
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
            minLength={8}
            placeholder="8 caractères minimum"
          />

          {error && <Alert variant="error">{error}</Alert>}

          <Button type="submit" loading={loading} className="w-full mt-2">
            S&apos;inscrire
          </Button>
        </form>

        <p className="text-sm text-center text-muted mt-6">
          Déjà inscrit ?{" "}
          <Link href="/connexion" className="text-primary font-medium hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
