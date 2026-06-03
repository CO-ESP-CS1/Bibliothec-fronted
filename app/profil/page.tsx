"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";

function ProfilContent() {
  const { user, token, logout, refreshUser, isOfflineSession, isAdmin } = useAuth();
  const isOnline = useOnlineStatus();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setNom(user.nom);
      setPrenom(user.prenom);
    }
  }, [user]);

  async function handleProfilSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !isOnline) return;
    setSaving(true);
    setProfileError("");
    setProfileSuccess("");
    try {
      await authApi.modifierProfil(token, {
        nom: nom.trim(),
        prenom: prenom.trim(),
      });
      await refreshUser();
      setProfileSuccess("Votre nom et prénom ont été mis à jour.");
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
      <h1 className="font-serif text-3xl font-bold text-primary mb-8">Mon profil</h1>

      {!isOnline && (
        <Alert variant="warning" className="mb-6">
          Mode hors ligne — certaines actions nécessitent une connexion internet.
          {isOfflineSession && " Vos informations de profil sont affichées depuis la mémoire locale."}
        </Alert>
      )}

      <div className="bg-card rounded-2xl border border-border p-6 mb-6 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-semibold text-primary">
            {user.prenom[0]}{user.nom[0]}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.prenom} {user.nom}</h2>
            <p className="text-muted text-sm">{user.email}</p>
            <Badge className="mt-2 bg-primary/10 text-primary">{user.role}</Badge>
          </div>
        </div>
        {user.createdAt && (
          <p className="text-sm text-muted">Membre depuis {formatDate(user.createdAt)}</p>
        )}
        {user.derniereConnexion && (
          <p className="text-sm text-muted">Dernière connexion : {formatDate(user.derniereConnexion)}</p>
        )}
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 mb-6 shadow-sm">
        <h3 className="font-semibold mb-1">Identité</h3>
        <p className="text-sm text-muted mb-4">
          Modifiez votre nom et prénom affichés sur votre compte.
        </p>
        <form onSubmit={handleProfilSubmit} className="flex flex-col gap-4">
          <Input
            label="Prénom *"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            required
            disabled={!isOnline}
          />
          <Input
            label="Nom *"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
            disabled={!isOnline}
          />
          {profileError && <Alert variant="error">{profileError}</Alert>}
          {profileSuccess && <Alert variant="success">{profileSuccess}</Alert>}
          <Button type="submit" loading={saving} disabled={!isOnline}>
            Enregistrer
          </Button>
        </form>
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 mb-6 shadow-sm">
        <h3 className="font-semibold mb-1">Sécurité du compte</h3>
        <p className="text-sm text-muted mb-4">
          Modifiez votre mot de passe pour sécuriser votre compte.
        </p>
        <Link href="/profil/mot-de-passe">
          <Button variant="secondary" className="w-full sm:w-auto" disabled={!isOnline}>
            Réinitialiser le mot de passe
          </Button>
        </Link>
      </div>

      <div className="bg-card rounded-2xl border border-red-200 p-6 mb-6 shadow-sm">
        <h3 className="font-semibold text-red-700 mb-1">Supprimer mon compte</h3>
        {isAdmin ? (
          <Alert variant="info" className="mt-3">
            Les comptes <strong>administrateur</strong> ne peuvent pas être supprimés depuis
            l&apos;application. Connectez-vous avec un compte lecteur (<code className="text-xs">USER</code>)
            pour tester cette fonctionnalité, ou contactez l&apos;équipe technique.
          </Alert>
        ) : (
          <>
            <p className="text-sm text-muted mb-4 leading-relaxed">
              Vous serez guidé sur une page dédiée qui détaille les conséquences de la suppression
              avant de confirmer votre choix.
            </p>
            <Link href="/profil/supprimer-compte">
              <Button
                variant="secondary"
                className="w-full sm:w-auto border-red-200 text-red-700 hover:bg-red-50"
                disabled={!isOnline}
              >
                Continuer vers la suppression
              </Button>
            </Link>
          </>
        )}
      </div>

      <Button
        variant="ghost"
        className="text-red-600"
        onClick={() => setLogoutConfirmOpen(true)}
      >
        Déconnexion
      </Button>

      <ConfirmModal
        open={logoutConfirmOpen}
        title="Se déconnecter ?"
        description="Vous devrez vous reconnecter pour accéder à votre bibliothèque et à vos achats."
        confirmLabel="Se déconnecter"
        cancelLabel="Annuler"
        variant="danger"
        onConfirm={() => {
          logout();
          setLogoutConfirmOpen(false);
        }}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </div>
  );
}

export default function ProfilPage() {
  return (
    <Suspense>
      <AuthGuard>
        <ProfilContent />
      </AuthGuard>
    </Suspense>
  );
}
