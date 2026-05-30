"use client";

import {
  IconBooks,
  IconRevenue,
  IconSales,
  IconUsers,
} from "@/components/admin/AdminIcons";
import { StatCard } from "@/components/admin/StatCard";
import { TopVentesChart } from "@/components/admin/TopVentesChart";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { adminApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminStats } from "@/lib/types";
import { formatPrix } from "@/lib/utils";
import { useEffect, useState } from "react";

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    adminApi
      .stats(token)
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : "Erreur"))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner className="size-10" /></div>;
  }

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!stats) return null;

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard label="Utilisateurs" value={stats.utilisateurs} icon={<IconUsers />} />
        <StatCard label="Livres" value={stats.livres} icon={<IconBooks />} />
        <StatCard
          label="Ventes réussies"
          value={stats.achatsReussis}
          icon={<IconSales />}
        />
        <StatCard
          label="Chiffre d'affaires"
          value={formatPrix(stats.chiffreAffaires)}
          icon={<IconRevenue />}
        />
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <h2 className="mb-6 font-semibold text-foreground">Top ventes</h2>
        {stats.topVentes.length > 0 ? (
          <TopVentesChart topVentes={stats.topVentes} />
        ) : (
          <p className="py-12 text-center text-sm text-muted">
            Aucune vente enregistrée pour le moment.
          </p>
        )}
      </div>
    </div>
  );
}
