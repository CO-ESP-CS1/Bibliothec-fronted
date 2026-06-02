"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { achatsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { DeviseOption, IndicatifOption } from "@/lib/types";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function PreuveFormContent() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const router = useRouter();
  const [devises, setDevises] = useState<DeviseOption[]>([]);
  const [indicatifs, setIndicatifs] = useState<IndicatifOption[]>([]);
  const [refTransaction, setRefTransaction] = useState("");
  const [nomBanque, setNomBanque] = useState("");
  const [montantDeclare, setMontantDeclare] = useState("");
  const [deviseDeclare, setDeviseDeclare] = useState("EUR");
  const [datePaiement, setDatePaiement] = useState("");
  const [telephoneIndicatif, setTelephoneIndicatif] = useState("");
  const [telephoneNumero, setTelephoneNumero] = useState("");
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadPct, setUploadPct] = useState(0);

  useEffect(() => {
    if (!token) return;
    Promise.all([achatsApi.devises(token), achatsApi.indicatifsTelephone(token)])
      .then(([devisesRes, indicatifsRes]) => {
        setDevises(devisesRes.devises);
        if (devisesRes.devises.length) setDeviseDeclare(devisesRes.devises[0].code);
        setIndicatifs(indicatifsRes.indicatifs);
      })
      .catch(() => setError("Impossible de charger le formulaire"))
      .finally(() => setInitLoading(false));
  }, [token]);

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files ?? []).slice(0, 2);
    setFichiers(list);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !id) return;

    if (fichiers.length === 0) {
      setError("Ajoutez au moins une capture ou un reçu (PDF ou image).");
      return;
    }

    const hasIndicatif = !!telephoneIndicatif;
    const hasNumero = !!telephoneNumero.trim();
    if (hasIndicatif !== hasNumero) {
      setError("Indicatif pays et numéro doivent être renseignés ensemble.");
      return;
    }
    if (hasNumero && !/^[0-9]{6,15}$/.test(telephoneNumero.trim())) {
      setError("Le numéro doit contenir 6 à 15 chiffres (sans indicatif).");
      return;
    }

    const form = new FormData();
    form.append("refTransaction", refTransaction.trim());
    form.append("nomBanque", nomBanque.trim());
    form.append("montantDeclare", montantDeclare);
    form.append("deviseDeclare", deviseDeclare);
    form.append("datePaiement", new Date(datePaiement).toISOString());
    if (hasIndicatif && hasNumero) {
      form.append("telephoneIndicatif", telephoneIndicatif);
      form.append("telephoneNumero", telephoneNumero.trim());
    }
    fichiers.forEach((f) => form.append("preuves", f));

    setLoading(true);
    setError("");
    setUploadPct(0);
    try {
      await achatsApi.soumettrePreuve(token, id, form, {
        onUploadProgress: setUploadPct,
      });
      router.push(`/achats/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Envoi impossible");
    } finally {
      setLoading(false);
    }
  }

  if (initLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
      <h1 className="font-serif text-2xl font-bold text-primary mb-2">
        Preuve de paiement
      </h1>
      <p className="text-sm text-muted mb-6">
        Maximum 2 fichiers (JPEG, PNG, WebP ou PDF). Validation habituelle sous 24 h.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col gap-4"
      >
        <Input
          label="Référence / numéro de transaction"
          value={refTransaction}
          onChange={(e) => setRefTransaction(e.target.value)}
          required
          maxLength={200}
        />
        <Input
          label="Banque ou service utilisé"
          value={nomBanque}
          onChange={(e) => setNomBanque(e.target.value)}
          required
          maxLength={200}
          placeholder="ex. Wise, BNP Paribas, Revolut..."
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Montant envoyé"
            type="number"
            step="0.01"
            min="0.01"
            value={montantDeclare}
            onChange={(e) => setMontantDeclare(e.target.value)}
            required
          />
          <Select
            label="Devise"
            value={deviseDeclare}
            onChange={(e) => setDeviseDeclare(e.target.value)}
            options={devises.map((d) => ({
              value: d.code,
              label: `${d.code} — ${d.label}`,
            }))}
          />
        </div>
        <Input
          label="Date du paiement"
          type="date"
          value={datePaiement}
          onChange={(e) => setDatePaiement(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">
            Téléphone de contact <span className="text-muted font-normal">(facultatif)</span>
          </span>
          <p className="text-xs text-muted mb-1">
            Pour vous recontacter en cas de question sur votre virement.
          </p>
          <div className="grid grid-cols-5 gap-2">
            <Select
              label="Indicatif"
              value={telephoneIndicatif}
              onChange={(e) => setTelephoneIndicatif(e.target.value)}
              options={[
                { value: "", label: "—" },
                ...indicatifs.map((i) => ({
                  value: i.code,
                  label: i.label,
                })),
              ]}
            />
            <div className="col-span-4">
              <Input
                label="Numéro"
                type="tel"
                value={telephoneNumero}
                onChange={(e) =>
                  setTelephoneNumero(e.target.value.replace(/\D/g, "").slice(0, 15))
                }
                placeholder="Sans indicatif"
                maxLength={15}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">
            Preuves (1 à 2 fichiers)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            multiple
            onChange={handleFiles}
            className="text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary"
          />
          {fichiers.length > 0 && (
            <p className="text-xs text-muted">
              {fichiers.map((f) => f.name).join(", ")}
            </p>
          )}
        </div>

        {loading && uploadPct > 0 && (
          <p className="text-xs text-muted text-center">Envoi… {uploadPct}%</p>
        )}

        {error && <Alert variant="error">{error}</Alert>}

        <Alert variant="info">
          Pas d&apos;inquiétude : votre commande reste enregistrée. Nous vérifions chaque
          virement manuellement.
        </Alert>

        <div className="flex gap-3 pt-2">
          <Link href={`/achats/${id}`} className="flex-1">
            <Button type="button" variant="secondary" className="w-full">
              Retour
            </Button>
          </Link>
          <Button type="submit" className="flex-1" loading={loading}>
            Envoyer
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function PreuvePage() {
  return (
    <Suspense>
      <AuthGuard>
        <PreuveFormContent />
      </AuthGuard>
    </Suspense>
  );
}
