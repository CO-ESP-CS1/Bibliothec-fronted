"use client";

import { Alert } from "@/components/ui/Alert";
import { BookCover } from "@/components/books/BookCover";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { Textarea } from "@/components/ui/Textarea";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminLivre } from "@/lib/types";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function AdminModifierLivrePage() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const livreId = typeof params.id === "string" ? params.id : "";

  const [livre, setLivre] = useState<AdminLivre | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [phase, setPhase] = useState<"idle" | "upload" | "processing">("idle");
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const [titre, setTitre] = useState("");
  const [auteur, setAuteur] = useState("");
  const [resume, setResume] = useState("");
  const [prix, setPrix] = useState("");
  const [format, setFormat] = useState("PDF");
  const [nombrePages, setNombrePages] = useState("");
  const [anneePublication, setAnneePublication] = useState("");
  const [fichier, setFichier] = useState<File | null>(null);
  const [couverture, setCouverture] = useState<File | null>(null);

  useEffect(() => {
    if (!token || !livreId) return;
    setLoading(true);
    adminApi
      .detailLivre(token, livreId)
      .then((data) => {
        setLivre(data);
        setTitre(data.titre);
        setAuteur(data.auteur ?? "");
        setResume(data.resume ?? "");
        setPrix(String(data.prix));
        setFormat(data.format);
        setNombrePages(data.nombrePages != null ? String(data.nombrePages) : "");
        setAnneePublication(
          data.anneePublication != null ? String(data.anneePublication) : "",
        );
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Livre introuvable"),
      )
      .finally(() => setLoading(false));
  }, [token, livreId]);

  useEffect(() => {
    if (!saving) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saving]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !livreId) return;

    setSaving(true);
    setError("");
    setUploadPercent(0);
    setPhase(fichier || couverture ? "upload" : "processing");
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const formData = new FormData();
    formData.append("titre", titre);
    formData.append("auteur", auteur.trim());
    if (resume) formData.append("resume", resume);
    formData.append("prix", prix);
    formData.append("format", format);
    if (nombrePages) formData.append("nombrePages", nombrePages);
    if (anneePublication) formData.append("anneePublication", anneePublication);
    if (fichier) formData.append("fichier", fichier);
    if (couverture) formData.append("couverture", couverture);

    try {
      await adminApi.modifierLivre(token, livreId, formData, {
        signal: abortRef.current.signal,
        onUploadProgress: (percent) => {
          setUploadPercent(percent);
          if (percent >= 100) setPhase("processing");
        },
      });
      router.push("/admin/livres");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la modification");
    } finally {
      setSaving(false);
      setPhase("idle");
      setUploadPercent(0);
      abortRef.current = null;
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (!livre) {
    return (
      <div>
        <Alert variant="error">{error || "Livre introuvable"}</Alert>
        <Link href="/admin/livres" className="text-sm text-primary hover:underline mt-4 inline-block">
          ← Retour aux livres
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Link href="/admin/livres" className="text-sm text-primary hover:underline mb-4 inline-block">
        ← Retour aux livres
      </Link>
      <h2 className="font-serif text-xl font-bold mb-6">Modifier le livre</h2>

      {livre.categorie && (
        <p className="text-sm text-muted mb-4">
          Catégorie : <span className="text-foreground font-medium">{livre.categorie.nom}</span>
          <span className="block text-xs mt-0.5">La catégorie ne peut pas être modifiée depuis cet écran.</span>
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-card rounded-2xl border border-border p-6 flex flex-col gap-4 shadow-sm"
      >
        <Input label="Titre *" value={titre} onChange={(e) => setTitre(e.target.value)} required />
        <Input
          label="Auteur"
          value={auteur}
          onChange={(e) => setAuteur(e.target.value)}
          placeholder="Laisser vide pour l'auteur par défaut"
        />
        <Textarea label="Résumé" value={resume} onChange={(e) => setResume(e.target.value)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Prix (XAF) *"
            type="number"
            min="0"
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
            required
          />
          <Select
            label="Format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            options={[
              { value: "PDF", label: "PDF" },
              { value: "EPUB", label: "EPUB" },
              { value: "MOBI", label: "MOBI" },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nombre de pages"
            type="number"
            value={nombrePages}
            onChange={(e) => setNombrePages(e.target.value)}
          />
          <Input
            label="Année de publication"
            type="number"
            value={anneePublication}
            onChange={(e) => setAnneePublication(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Couverture actuelle</p>
          <BookCover src={livre.couvertureUrl} alt={livre.titre} variant="card" className="w-24" />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Nouvelle couverture (optionnel)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCouverture(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary/80 file:text-white file:cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Remplacer le fichier du livre (optionnel)</label>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary file:text-white file:cursor-pointer"
          />
          <p className="text-xs text-muted">Laissez vide pour conserver le fichier actuel.</p>
        </div>

        {saving && (fichier || couverture) && (
          <div className="rounded-xl border border-border bg-background px-4 py-3 text-sm">
            <p className="font-medium text-foreground">
              {phase === "upload"
                ? `Envoi des fichiers… ${uploadPercent}%`
                : "Enregistrement en cours…"}
            </p>
            <div className="mt-2 h-2 rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-primary transition-[width] duration-200"
                style={{
                  width: phase === "processing" ? "100%" : `${uploadPercent}%`,
                }}
              />
            </div>
          </div>
        )}

        {error && <Alert variant="error">{error}</Alert>}

        <Button type="submit" loading={saving} className="mt-2">
          Enregistrer les modifications
        </Button>
      </form>
    </div>
  );
}
