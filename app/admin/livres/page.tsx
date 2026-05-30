"use client";

import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { BookCover } from "@/components/books/BookCover";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminLivre } from "@/lib/types";
import { formatPrix, statutColor, statutLabel } from "@/lib/utils";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function AdminLivresPage() {
  const { token } = useAuth();
  const [livres, setLivres] = useState<AdminLivre[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [archiving, setArchiving] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const filteredLivres = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return livres;
    return livres.filter((livre) => {
      const category = livre.categorie?.nom ?? "";
      return [livre.titre, livre.format, category, livre.statut]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [livres, search]);


  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setLivres(await adminApi.livres(token));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleArchiver(id: string) {
    if (!token || !confirm("Archiver ce livre ?")) return;
    setArchiving(id);
    try {
      await adminApi.archiverLivre(token, id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setArchiving(null);
    }
  }

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner className="size-10" /></div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <p className="text-muted text-sm">{filteredLivres.length} livre(s)</p>
        <Link href="/admin/livres/nouveau">
          <Button>+ Ajouter un livre</Button>
        </Link>
      </div>
      <div className="mb-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher (titre, format, catégorie, statut)"
          aria-label="Rechercher un livre"
        />
      </div>

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}

      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background">
              <tr className="text-left text-muted">
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3 hidden sm:table-cell">Prix</th>
                <th className="px-4 py-3 hidden md:table-cell">Statut</th>
                <th className="px-4 py-3 hidden lg:table-cell">Ventes</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLivres.map((livre) => (
                <tr key={livre.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <BookCover src={livre.couvertureUrl} alt="" variant="thumb" />
                      <div>
                        <p className="font-medium">{livre.titre}</p>
                        <p className="text-xs text-muted">{livre.format}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {formatPrix(livre.prix, livre.devise)}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <Badge className={statutColor(livre.statut)}>
                      {statutLabel(livre.statut)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {livre._count?.achats ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="danger"
                      size="sm"
                      loading={archiving === livre.id}
                      onClick={() => handleArchiver(livre.id)}
                      disabled={livre.statut === "ARCHIVE"}
                    >
                      Archiver
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredLivres.length === 0 && (
                <tr className="border-t border-border">
                  <td className="px-4 py-8 text-center text-muted" colSpan={5}>
                    Aucun livre ne correspond à la recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
