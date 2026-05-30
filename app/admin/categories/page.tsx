"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Textarea } from "@/components/ui/Textarea";
import { adminApi, catalogueApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Categorie } from "@/lib/types";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter((cat) =>
      [cat.nom, cat.description ?? ""].join(" ").toLowerCase().includes(query),
    );
  }, [categories, search]);


  const load = useCallback(async () => {
    setLoading(true);
    try {
      setCategories(await catalogueApi.categories());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setCreating(true);
    setError("");
    setSuccess("");
    try {
      await adminApi.creerCategorie(token, {
        nom,
        description: description || undefined,
      });
      setNom("");
      setDescription("");
      setSuccess("Catégorie créée");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2 className="font-semibold mb-4">Catégories existantes</h2>
        <div className="mb-4">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une catégorie"
            aria-label="Rechercher une catégorie"
          />
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <ul className="bg-card rounded-2xl border border-border divide-y divide-border">
            {filteredCategories.map((cat) => (
              <li key={cat.id} className="px-4 py-3">
                <p className="font-medium">{cat.nom}</p>
                {cat.description && (
                  <p className="text-sm text-muted">{cat.description}</p>
                )}
              </li>
            ))}
            {filteredCategories.length === 0 && (
              <li className="px-4 py-8 text-center text-muted">
                {search.trim()
                  ? "Aucune catégorie ne correspond à la recherche."
                  : "Aucune catégorie"}
              </li>
            )}
          </ul>
        )}
      </div>

      <div>
        <h2 className="font-semibold mb-4">Nouvelle catégorie</h2>
        <form
          onSubmit={handleCreate}
          className="bg-card rounded-2xl border border-border p-6 flex flex-col gap-4 shadow-sm"
        >
          <Input label="Nom *" value={nom} onChange={(e) => setNom(e.target.value)} required />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <Button type="submit" loading={creating}>Créer</Button>
        </form>
      </div>
    </div>
  );
}
