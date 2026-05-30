"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { adminApi, catalogueApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Categorie } from "@/lib/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function AdminNouveauLivrePage() {
  const { token } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [phase, setPhase] = useState<"idle" | "upload" | "processing">("idle");
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const [titre, setTitre] = useState("");
  const [auteur, setAuteur] = useState("");
  const [resume, setResume] = useState("");
  const [prix, setPrix] = useState("");
  const [format, setFormat] = useState("PDF");
  const [categorieId, setCategorieId] = useState("");
  const [nombrePages, setNombrePages] = useState("");
  const [anneePublication, setAnneePublication] = useState("");
  const [fichier, setFichier] = useState<File | null>(null);
  const [couverture, setCouverture] = useState<File | null>(null);

  useEffect(() => {
    catalogueApi.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!loading) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !fichier) {
      setError("Le fichier PDF est obligatoire");
      return;
    }

    setLoading(true);
    setError("");
    setUploadPercent(0);
    setPhase("upload");
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const formData = new FormData();
    formData.append("titre", titre);
    if (auteur.trim()) formData.append("auteur", auteur.trim());
    if (resume) formData.append("resume", resume);
    formData.append("prix", prix);
    formData.append("format", format);
    if (categorieId) formData.append("categorieId", categorieId);
    if (nombrePages) formData.append("nombrePages", nombrePages);
    if (anneePublication) formData.append("anneePublication", anneePublication);
    formData.append("fichier", fichier);
    if (couverture) formData.append("couverture", couverture);

    try {
      await adminApi.creerLivre(token, formData, {
        signal: abortRef.current.signal,
        onUploadProgress: (percent) => {
          setUploadPercent(percent);
          if (percent >= 100) setPhase("processing");
        },
      });
      router.push("/admin/livres");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la création");
    } finally {
      setLoading(false);
      setPhase("idle");
      setUploadPercent(0);
      abortRef.current = null;
    }
  }

  return (
    <div className="max-w-2xl">
      <Link href="/admin/livres" className="text-sm text-primary hover:underline mb-4 inline-block">
        ← Retour aux livres
      </Link>
      <h2 className="font-serif text-xl font-bold mb-6">Ajouter un livre</h2>

      <form onSubmit={handleSubmit} className="bg-card rounded-2xl border border-border p-6 flex flex-col gap-4 shadow-sm">
        <Input label="Titre *" value={titre} onChange={(e) => setTitre(e.target.value)} required />
        <Input
          label="Auteur"
          value={auteur}
          onChange={(e) => setAuteur(e.target.value)}
          placeholder="Laisser vide pour l'auteur par défaut (Bernard Ossete Obela)"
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
        <Select
          label="Catégorie"
          value={categorieId}
          onChange={(e) => setCategorieId(e.target.value)}
          options={[
            { value: "", label: "— Aucune —" },
            ...categories.map((c) => ({ value: c.id, label: c.nom })),
          ]}
        />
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

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Fichier du livre (PDF) *</label>
          <input
            type="file"
            accept=".pdf,application/pdf"
            required
            onChange={(e) => setFichier(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary file:text-white file:cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Couverture (optionnel)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCouverture(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary/80 file:text-white file:cursor-pointer"
          />
        </div>

        {loading && (
          <div className="rounded-xl border border-border bg-background px-4 py-3 text-sm">
            <p className="font-medium text-foreground">
              {phase === "upload"
                ? `Envoi du fichier vers le serveur… ${uploadPercent}%`
                : "Fichier reçu — envoi vers Cloudinary et enregistrement…"}
            </p>
            <div className="mt-2 h-2 rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-primary transition-[width] duration-200"
                style={{
                  width: phase === "processing" ? "100%" : `${uploadPercent}%`,
                  opacity: phase === "processing" ? 0.5 : 1,
                }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">
              Ne fermez pas cette page. Un PDF volumineux peut prendre 1 à 2 minutes
              (réseau Wi‑Fi + Cloudinary).
            </p>
          </div>
        )}

        {error && <Alert variant="error">{error}</Alert>}

        <Button type="submit" loading={loading} className="mt-2">
          Publier le livre
        </Button>
      </form>
    </div>
  );
}
