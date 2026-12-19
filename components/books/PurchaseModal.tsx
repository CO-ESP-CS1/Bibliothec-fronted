"use client";

import { achatsApi, pawapayApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { CoordonneesBancaires, LivrePublic, OperateursResponse } from "@/lib/types";
import {
  phonePlaceholder,
  sanitizeLocalPhoneInput,
  toMsisdn,
  validateLocalPhone,
} from "@/lib/phone-validation";
import { cn, formatPrix } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { EnSavoirPlusPaiementButton } from "../achats/PaiementInternationalGuide";
import { Spinner } from "../ui/Spinner";

type Step = "choix" | "mobile" | "externe";

interface PurchaseModalProps {
  livre: LivrePublic;
  onClose: () => void;
}

export function PurchaseModal({ livre, onClose }: PurchaseModalProps) {
  const { token } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>("choix");
  const [operateurs, setOperateurs] = useState<OperateursResponse | null>(null);
  const [coords, setCoords] = useState<CoordonneesBancaires | null>(null);
  const [localNumero, setLocalNumero] = useState("");
  const [operateur, setOperateur] = useState("");
  const [numeroError, setNumeroError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (step === "mobile") {
      pawapayApi
        .operateurs()
        .then((data) => {
          setOperateurs(data);
          setOperateur(data.operateurParDefaut);
        })
        .catch(() => setError("Impossible de charger les opérateurs"));
    }
    if (step === "externe" && token && !coords) {
      achatsApi
        .coordonneesBancaires(token)
        .then(setCoords)
        .catch(() =>
          setError(
            "Le virement international est momentanément indisponible. Contactez-nous.",
          ),
        );
    }
  }, [step, token, coords]);

  function handleNumeroChange(value: string) {
    const digits = sanitizeLocalPhoneInput(value);
    setLocalNumero(digits);
    if (numeroError) {
      setNumeroError(validateLocalPhone(digits, operateur) ?? "");
    }
  }

  function handleOperateurChange(code: string) {
    setOperateur(code);
    if (localNumero) {
      setNumeroError(validateLocalPhone(localNumero, code) ?? "");
    }
  }

  async function handleMobileSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    const validationError = validateLocalPhone(localNumero, operateur);
    if (validationError) {
      setNumeroError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await achatsApi.initier(token, {
        livreId: livre.id,
        numeroTelephone: toMsisdn(localNumero),
        operateur: operateur || undefined,
      });
      router.push(`/achats/${res.achatId}`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'achat");
    } finally {
      setLoading(false);
    }
  }

  async function handleExterneConfirm() {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await achatsApi.initierExterne(token, { livreId: livre.id });
      router.push(`/achats/${res.achatId}`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la commande");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-serif text-xl font-semibold mb-1">Acheter ce livre</h2>
        <p className="text-sm text-muted mb-4">
          {livre.titre} —{" "}
          <strong className="text-primary">
            {formatPrix(livre.prix, livre.devise)}
          </strong>
        </p>

        {step === "choix" && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-foreground">
              Pouvez-vous payer par <strong>Mobile Money</strong> (MTN ou Airtel) ?
            </p>
            <Button className="w-full" onClick={() => setStep("mobile")}>
              Oui — Mobile Money
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setStep("externe")}
            >
              Non — virement international
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Annuler
            </Button>
          </div>
        )}

        {step === "mobile" && (
          <>
            {!operateurs ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : (
              <form onSubmit={handleMobileSubmit} className="flex flex-col gap-4">
                <Alert variant="info">
                  Paiement Mobile Money — {operateurs.devise}
                </Alert>

                <Select
                  label="Opérateur"
                  value={operateur}
                  onChange={(e) => handleOperateurChange(e.target.value)}
                  options={operateurs.operateurs.map((o) => ({
                    value: o.code,
                    label: `${o.nom} (${o.indicatif})`,
                  }))}
                />

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="numero-telephone"
                    className="text-sm font-medium text-foreground"
                  >
                    Numéro de téléphone
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-xl border border-r-0 border-border bg-muted/40 px-4 py-2.5 text-sm text-muted">
                      +242
                    </span>
                    <input
                      id="numero-telephone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={localNumero}
                      onChange={(e) => handleNumeroChange(e.target.value)}
                      placeholder={phonePlaceholder(operateur)}
                      maxLength={10}
                      required
                      className={cn(
                        "w-full rounded-r-xl border border-border bg-card px-4 py-2.5 text-foreground",
                        "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
                        numeroError && "border-red-400 focus:ring-red-200",
                      )}
                    />
                  </div>
                  {numeroError && (
                    <p className="text-sm text-red-600">{numeroError}</p>
                  )}
                </div>

                {error && <Alert variant="error">{error}</Alert>}

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setStep("choix")}
                  >
                    Retour
                  </Button>
                  <Button type="submit" className="flex-1" loading={loading}>
                    Payer
                  </Button>
                </div>
              </form>
            )}
          </>
        )}

        {step === "externe" && (
          <div className="flex flex-col gap-4">
            <Alert variant="info">
              Votre commande sera en <strong>attente de paiement</strong> jusqu&apos;à
              réception et validation de votre virement. Délai habituel :{" "}
              <strong>24 h</strong>. Aucune inquiétude — vous recevrez une
              notification sur le site.
            </Alert>

            <p className="text-sm font-medium text-foreground">
              Montant à virer :{" "}
              <span className="text-primary">
                {formatPrix(livre.prix, livre.devise)}
              </span>
            </p>

            {!coords ? (
              !error && (
                <div className="flex justify-center py-6">
                  <Spinner />
                </div>
              )
            ) : (
              <div className="rounded-xl border border-border bg-background/50 p-4 text-sm space-y-2">
                <p>
                  <span className="text-muted">Bénéficiaire :</span>{" "}
                  {coords.beneficiaire}
                </p>
                {coords.nomBanque && (
                  <p>
                    <span className="text-muted">Banque :</span> {coords.nomBanque}
                  </p>
                )}
                <p>
                  <span className="text-muted">IBAN :</span>{" "}
                  <span className="font-mono text-xs break-all">{coords.iban}</span>
                </p>
                {coords.bicSwift && (
                  <p>
                    <span className="text-muted">BIC / SWIFT :</span>{" "}
                    {coords.bicSwift}
                  </p>
                )}
                {coords.instructions && (
                  <p className="text-muted text-xs pt-1">{coords.instructions}</p>
                )}
              </div>
            )}

            <EnSavoirPlusPaiementButton avantCommande />

            {error && <Alert variant="error">{error}</Alert>}

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => setStep("choix")}
              >
                Retour
              </Button>
              <Button
                className="flex-1"
                loading={loading}
                disabled={!coords}
                onClick={handleExterneConfirm}
              >
                Confirmer la commande
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
