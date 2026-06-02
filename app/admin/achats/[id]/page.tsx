"use client";

import { PreuveViewerModal } from "@/components/admin/PreuveViewerModal";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { isPreuvePdf } from "@/lib/preuve-url";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminAchatDetail } from "@/lib/types";
import {
  formatDateShort,
  formatPrix,
  statutColor,
  statutLabel,
  typePaiementLabel,
} from "@/lib/utils";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminAchatDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const router = useRouter();
  const [achat, setAchat] = useState<AdminAchatDetail | null>(null);
  const [motif, setMotif] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showRevalider, setShowRevalider] = useState(false);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [viewer, setViewer] = useState<{ url: string; label: string } | null>(
    null,
  );

  function load() {
    if (!token || !id) return;
    adminApi
      .achatDetail(token, id)
      .then(setAchat)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erreur"),
      )
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [token, id]);

  async function valider() {
    if (!token || !id) return;
    setActing(true);
    setError("");
    try {
      const res = await adminApi.validerPaiement(token, id);
      setSuccess(res.message);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setActing(false);
    }
  }

  async function revalider() {
    if (!token || !id || !adminPassword.trim()) {
      setError("Saisissez votre mot de passe administrateur.");
      return;
    }
    setActing(true);
    setError("");
    try {
      const res = await adminApi.revaliderPaiement(token, id, adminPassword);
      setSuccess(res.message);
      setShowRevalider(false);
      setAdminPassword("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setActing(false);
    }
  }

  async function refuser() {
    if (!token || !id) return;
    setActing(true);
    setError("");
    try {
      const res = await adminApi.refuserPaiement(token, id, motif || undefined);
      setSuccess(res.message);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setActing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (!achat) {
    return <Alert variant="error">{error || "Commande introuvable"}</Alert>;
  }

  const soumission = achat.soumissionPaiement;
  const peutValider =
    achat.typePaiement === "EXTERNE" && achat.statut === "PAIEMENT_SOUMIS";
  const revalidation = achat.revalidation;
  const peutRevalider =
    achat.typePaiement === "EXTERNE" &&
    achat.statut === "ECHEC" &&
    revalidation?.eligible === true;

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href="/admin/achats"
        className="text-sm text-muted hover:text-primary"
      >
        ← Retour aux achats
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-primary">
            {achat.livre.titre}
          </h1>
          <p className="text-sm text-muted mt-1">
            {achat.utilisateur.prenom} {achat.utilisateur.nom} —{" "}
            {achat.utilisateur.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className={statutColor(achat.statut)}>
            {statutLabel(achat.statut)}
          </Badge>
          <Badge className="bg-zinc-100 text-zinc-700">
            {typePaiementLabel(achat.typePaiement)}
          </Badge>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-5 text-sm space-y-2">
        <p>
          <span className="text-muted">Montant commande :</span>{" "}
          {formatPrix(achat.montant, achat.devise)}
        </p>
        <p>
          <span className="text-muted">Créée le :</span>{" "}
          {formatDateShort(achat.createdAt)}
        </p>
        {achat.motifRefus && (
          <p className="text-red-600">
            <span className="text-muted">Motif refus :</span> {achat.motifRefus}
          </p>
        )}
      </div>

      {soumission && (
        <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
          <h2 className="font-semibold">Déclaration client</h2>
          <div className="text-sm space-y-1">
            <p>
              Référence : <strong>{soumission.refTransaction}</strong>
            </p>
            <p>Banque / service : {soumission.nomBanque}</p>
            <p>
              Montant déclaré :{" "}
              {formatPrix(soumission.montantDeclare, soumission.deviseDeclare)}
            </p>
            <p>Date paiement : {formatDateShort(soumission.datePaiement)}</p>
            {soumission.telephoneIndicatif && soumission.telephoneNumero && (
              <p>
                Téléphone :{" "}
                <strong>
                  +{soumission.telephoneIndicatif} {soumission.telephoneNumero}
                </strong>
              </p>
            )}
            <p className="text-muted text-xs">
              Soumis le {formatDateShort(soumission.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setViewer({ url: soumission.preuveUrl1, label: "Preuve 1" })
              }
            >
              Voir preuve 1
              {isPreuvePdf(soumission.preuveUrl1) ? " (PDF)" : " (image)"}
            </Button>
            {soumission.preuveUrl2 && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setViewer({
                    url: soumission.preuveUrl2!,
                    label: "Preuve 2",
                  })
                }
              >
                Voir preuve 2
                {isPreuvePdf(soumission.preuveUrl2) ? " (PDF)" : " (image)"}
              </Button>
            )}
          </div>
        </div>
      )}

      {peutRevalider && (
        <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
          <h2 className="font-semibold">Revalidation (paiement refusé)</h2>
          <p className="text-sm text-muted leading-relaxed">
            Ce paiement international avait été refusé. Vous pouvez le valider à
            nouveau après vérification de la preuve. Votre mot de passe admin
            est demandé pour confirmer cette action sensible.
          </p>
          {!showRevalider ? (
            <Button onClick={() => setShowRevalider(true)}>
              Revalider le paiement
            </Button>
          ) : (
            <div className="space-y-3">
              <Input
                label="Mot de passe administrateur"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                autoComplete="current-password"
              />
              <div className="flex flex-wrap gap-3">
                <Button loading={acting} onClick={revalider}>
                  Confirmer la revalidation
                </Button>
                <Button
                  variant="ghost"
                  disabled={acting}
                  onClick={() => {
                    setShowRevalider(false);
                    setAdminPassword("");
                  }}
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {achat.typePaiement === "EXTERNE" &&
        achat.statut === "ECHEC" &&
        revalidation &&
        !revalidation.eligible &&
        revalidation.raison && (
          <Alert variant="warning">
            Revalidation impossible : {revalidation.raison}
          </Alert>
        )}

      {peutValider && (
        <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
          <h2 className="font-semibold">Validation</h2>
          <Input
            label="Motif de refus (optionnel)"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Visible par le client en cas de refus"
          />
          <div className="flex flex-wrap gap-3">
            <Button loading={acting} onClick={valider}>
              Valider le paiement
            </Button>
            <Button variant="secondary" loading={acting} onClick={refuser}>
              Refuser
            </Button>
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {achat.statut === "SUCCES" && (
        <Button variant="ghost" onClick={() => router.push("/admin/achats")}>
          Retour à la liste
        </Button>
      )}

      <PreuveViewerModal
        open={!!viewer}
        url={viewer?.url ?? ""}
        label={viewer?.label ?? ""}
        onClose={() => setViewer(null)}
      />
    </div>
  );
}
