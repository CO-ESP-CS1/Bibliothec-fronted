"use client";

import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminUtilisateur } from "@/lib/types";
import { formatDateShort, roleLabel } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

export default function AdminUtilisateursPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<AdminUtilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((u) =>
      [u.prenom, u.nom, u.email, roleLabel(u.role)].join(" ").toLowerCase().includes(query),
    );
  }, [users, search]);


  useEffect(() => {
    if (!token) return;
    adminApi
      .utilisateurs(token)
      .then(setUsers)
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
        placeholder="Rechercher (nom, email, rôle)"
        aria-label="Rechercher un utilisateur"
      />
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background">
            <tr className="text-left text-muted">
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3 hidden sm:table-cell">Email</th>
              <th className="px-4 py-3">Rôle</th>
              <th className="px-4 py-3 hidden md:table-cell">Inscrit le</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium">
                  {u.prenom} {u.nom}
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-muted">{u.email}</td>
                <td className="px-4 py-3">
                  <Badge className={u.role === "ADMIN" ? "bg-brand-navy/10 text-brand-navy dark:bg-brand-sun/15 dark:text-brand-sun" : "bg-primary/10 text-primary"}>
                    {roleLabel(u.role)}
                  </Badge>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-muted">
                  {formatDateShort(u.createdAt)}
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr className="border-t border-border">
                <td className="px-4 py-8 text-center text-muted" colSpan={4}>
                  Aucun utilisateur ne correspond à la recherche.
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
