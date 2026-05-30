"use client";



import { AuthGuard } from "@/components/auth/AuthGuard";

import { Alert } from "@/components/ui/Alert";

import { Badge } from "@/components/ui/Badge";

import { Button } from "@/components/ui/Button";

import { ConfirmModal } from "@/components/ui/ConfirmModal";

import { useAuth } from "@/lib/auth";

import { useOnlineStatus } from "@/lib/use-online-status";

import { formatDate } from "@/lib/utils";

import Link from "next/link";

import { Suspense, useState } from "react";



function ProfilContent() {

  const { user, logout, isOfflineSession } = useAuth();

  const isOnline = useOnlineStatus();

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);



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

