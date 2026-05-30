"use client";

import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminAchat } from "@/lib/types";
import { formatDateShort, formatPrix, statutColor, statutLabel } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

export default function AdminAchatsPage() {
  const { token } = useAuth();
  const [achats, setAchats] = useState<AdminAchat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const filteredAchats = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return achats;
    return achats.filter((a) =>
      [
        a.livre.titre,
        a.utilisateur.prenom,
        a.utilisateur.nom,
        a.utilisateur.email,
        a.statut,
        a.devise,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [achats, search]);


  useEffect(() => {
    if (!token) return;
    adminApi
      .achats(token)
      .then(setAchats)
      .catch((err) => setError(err instanceof Error ? err.message : "Erreur"))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner className="size-10" /></div>;
  }

  if (error) return <Alert variant="error">{error}</Alert>;

  return (
    <div className="space-y-4">
      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher (livre, utilisateur, email, statut)"
        aria-label="Rechercher un achat"
      />
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
      <p className="px-4 py-3 text-sm text-muted border-b border-border">
        {filteredAchats.length} résultat(s)
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background">
            <tr className="text-left text-muted">
              <th className="px-4 py-3">Livre</th>
              <th className="px-4 py-3 hidden md:table-cell">Utilisateur</th>
              <th className="px-4 py-3">Montant</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 hidden sm:table-cell">Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredAchats.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{a.livre.titre}</td>
                <td className="px-4 py-3 hidden md:table-cell text-muted">
                  {a.utilisateur.prenom} {a.utilisateur.nom}
                  <br />
                  <span className="text-xs">{a.utilisateur.email}</span>
                </td>
                <td className="px-4 py-3">{formatPrix(a.montant, a.devise)}</td>
                <td className="px-4 py-3">
                  <Badge className={statutColor(a.statut)}>{statutLabel(a.statut)}</Badge>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-muted">
                  {formatDateShort(a.createdAt)}
                </td>
              </tr>
            ))}
            {filteredAchats.length === 0 && (
              <tr className="border-t border-border">
                <td className="px-4 py-8 text-center text-muted" colSpan={5}>
                  Aucun achat ne correspond à la recherche.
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
