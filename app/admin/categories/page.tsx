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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNom, setEditNom] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [saving, setSaving] = useState(false);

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

  function startEdit(cat: Categorie) {
    setEditingId(cat.id);
    setEditNom(cat.nom);
    setEditDescription(cat.description ?? "");
    setError("");
    setSuccess("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditNom("");
    setEditDescription("");
  }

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

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !editingId) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adminApi.modifierCategorie(token, editingId, {
        nom: editNom,
        description: editDescription,
      });
      setSuccess("Catégorie mise à jour");
      cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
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
        {error && !editingId && <Alert variant="error" className="mb-4">{error}</Alert>}
        {success && <Alert variant="success" className="mb-4">{success}</Alert>}
        {loading ? (
          <Spinner />
        ) : (
          <ul className="bg-card rounded-2xl border border-border divide-y divide-border">
            {filteredCategories.map((cat) => (
              <li key={cat.id} className="px-4 py-3">
                {editingId === cat.id ? (
                  <form onSubmit={handleUpdate} className="flex flex-col gap-3">
                    <Input
                      label="Nom *"
                      value={editNom}
                      onChange={(e) => setEditNom(e.target.value)}
                      required
                    />
                    <Textarea
                      label="Description"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                    {error && <Alert variant="error">{error}</Alert>}
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" loading={saving}>
                        Enregistrer
                      </Button>
                      <Button type="button" variant="secondary" size="sm" onClick={cancelEdit}>
                        Annuler
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{cat.nom}</p>
                      {cat.description && (
                        <p className="text-sm text-muted">{cat.description}</p>
                      )}
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => startEdit(cat)}>
                      Modifier
                    </Button>
                  </div>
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
          {error && !editingId && <Alert variant="error">{error}</Alert>}
          <Button type="submit" loading={creating}>Créer</Button>
        </form>
      </div>
    </div>
  );
}
