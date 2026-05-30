"use client";

import { achatsApi, pawapayApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { LivrePublic, OperateursResponse } from "@/lib/types";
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
import { Spinner } from "../ui/Spinner";

interface PurchaseModalProps {
  livre: LivrePublic;
  onClose: () => void;
}

export function PurchaseModal({ livre, onClose }: PurchaseModalProps) {
  const { token } = useAuth();
  const router = useRouter();
  const [operateurs, setOperateurs] = useState<OperateursResponse | null>(null);
  const [localNumero, setLocalNumero] = useState("");
  const [operateur, setOperateur] = useState("");
  const [numeroError, setNumeroError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    pawapayApi.operateurs().then((data) => {
      setOperateurs(data);
      setOperateur(data.operateurParDefaut);
    }).catch(() => setError("Impossible de charger les opérateurs"));
  }, []);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    const validationError = validateLocalPhone(localNumero, operateur);
    if (validationError) {
      setNumeroError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    setNumeroError("");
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-card rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-serif text-xl font-semibold mb-1">Acheter ce livre</h2>
        <p className="text-sm text-muted mb-4">
          {livre.titre} — <strong className="text-primary">{formatPrix(livre.prix, livre.devise)}</strong>
        </p>

        {!operateurs ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Alert variant="info">
              Paiement Mobile Money ({operateurs.pays}) — {operateurs.devise}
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
              <p className="text-xs text-muted">
                {operateur.includes("AIRTEL")
                  ? "Airtel : commence par 05 — 10 chiffres max."
                  : "MTN : commence par 06 — 10 chiffres max."}
              </p>
              {numeroError && <p className="text-sm text-red-600">{numeroError}</p>}
            </div>

            {operateurs.numerosTestSandbox && (
              <p className="text-xs text-muted">
                Sandbox : MTN {operateurs.numerosTestSandbox.MTN_MOMO_COG} · Airtel{" "}
                {operateurs.numerosTestSandbox.AIRTEL_COG}
              </p>
            )}

            {error && <Alert variant="error">{error}</Alert>}

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
                Annuler
              </Button>
              <Button type="submit" className="flex-1" loading={loading}>
                Payer
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
