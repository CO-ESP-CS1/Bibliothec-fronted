"use client";



import { ArchiveLivreModal } from "@/components/admin/ArchiveLivreModal";

import { Alert } from "@/components/ui/Alert";

import { Badge } from "@/components/ui/Badge";

import { BookCover } from "@/components/books/BookCover";

import { Button } from "@/components/ui/Button";

import { ConfirmModal } from "@/components/ui/ConfirmModal";

import { Input } from "@/components/ui/Input";

import { Select } from "@/components/ui/Select";

import { Spinner } from "@/components/ui/Spinner";

import { adminApi } from "@/lib/api";

import { useAuth } from "@/lib/auth";

import { matchesAnySearchField } from "@/lib/search";

import type { AdminLivre } from "@/lib/types";

import { cn, formatDateShort, formatPrix, statutColor, statutLabel } from "@/lib/utils";

import Link from "next/link";

import { useCallback, useEffect, useMemo, useState } from "react";



type StatutFilter = "all" | "PUBLIE" | "ARCHIVE";

type SortKey = "date-desc" | "titre-asc" | "ventes-desc";



const STATUT_FILTERS: { value: StatutFilter; label: string }[] = [

  { value: "all", label: "Tous" },

  { value: "PUBLIE", label: "Publiés" },

  { value: "ARCHIVE", label: "Archivés" },

];



const SORT_OPTIONS: { value: SortKey; label: string }[] = [

  { value: "date-desc", label: "Plus récents" },

  { value: "titre-asc", label: "Titre (A → Z)" },

  { value: "ventes-desc", label: "Ventes" },

];



export default function AdminLivresPage() {

  const { token } = useAuth();

  const [livres, setLivres] = useState<AdminLivre[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [archiving, setArchiving] = useState<string | null>(null);

  const [restoring, setRestoring] = useState<string | null>(null);

  const [archiveTarget, setArchiveTarget] = useState<AdminLivre | null>(null);

  const [restoreTarget, setRestoreTarget] = useState<AdminLivre | null>(null);

  const [search, setSearch] = useState("");

  const [statutFilter, setStatutFilter] = useState<StatutFilter>("all");

  const [sortBy, setSortBy] = useState<SortKey>("date-desc");



  const counts = useMemo(

    () => ({

      all: livres.length,

      publie: livres.filter((l) => l.statut === "PUBLIE").length,

      archive: livres.filter((l) => l.statut === "ARCHIVE").length,

    }),

    [livres],

  );



  const filteredLivres = useMemo(() => {

    let list = livres;



    if (statutFilter === "PUBLIE") {

      list = list.filter((l) => l.statut === "PUBLIE");

    } else if (statutFilter === "ARCHIVE") {

      list = list.filter((l) => l.statut === "ARCHIVE");

    }



    const query = search.trim();

    if (query) {

      list = list.filter((livre) =>

        matchesAnySearchField(

          [

            livre.titre,

            livre.format,

            livre.categorie?.nom,

            livre.statut,

            statutLabel(livre.statut),

          ],

          query,

        ),

      );

    }



    const sorted = [...list];

    switch (sortBy) {

      case "titre-asc":

        sorted.sort((a, b) => a.titre.localeCompare(b.titre, "fr"));

        break;

      case "ventes-desc":

        sorted.sort(

          (a, b) => (b._count?.achats ?? 0) - (a._count?.achats ?? 0),

        );

        break;

      default:

        sorted.sort(

          (a, b) =>

            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),

        );

    }

    return sorted;

  }, [livres, search, statutFilter, sortBy]);



  const load = useCallback(async () => {

    if (!token) return;

    setLoading(true);

    setError("");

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



  async function confirmArchiver() {

    if (!token || !archiveTarget) return;

    setArchiving(archiveTarget.id);

    setSuccess("");

    try {

      await adminApi.archiverLivre(token, archiveTarget.id);

      setArchiveTarget(null);

      setSuccess(`« ${archiveTarget.titre} » a été archivé.`);

      await load();

    } catch (err) {

      setError(err instanceof Error ? err.message : "Erreur");

    } finally {

      setArchiving(null);

    }

  }



  async function confirmDesarchiver() {

    if (!token || !restoreTarget) return;

    setRestoring(restoreTarget.id);

    setSuccess("");

    try {

      await adminApi.desarchiverLivre(token, restoreTarget.id);

      setRestoreTarget(null);

      setSuccess(`« ${restoreTarget.titre} » est de nouveau publié dans le catalogue.`);

      await load();

    } catch (err) {

      setError(err instanceof Error ? err.message : "Erreur");

    } finally {

      setRestoring(null);

    }

  }



  if (loading) {

    return (

      <div className="flex justify-center py-16">

        <Spinner className="size-10" />

      </div>

    );

  }



  return (

    <div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

        <p className="text-muted text-sm">

          {filteredLivres.length} affiché(s) · {counts.publie} publié(s) ·{" "}

          {counts.archive} archivé(s)

        </p>

        <Link href="/admin/livres/nouveau">

          <Button>+ Ajouter un livre</Button>

        </Link>

      </div>



      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">

        <div className="flex-1">

          <Input

            value={search}

            onChange={(e) => setSearch(e.target.value)}

            placeholder="Rechercher (titre, format, catégorie, statut…)"

            aria-label="Rechercher un livre"

          />

        </div>

        <div className="w-full sm:w-48">

          <Select

            label="Tri"

            value={sortBy}

            onChange={(e) => setSortBy(e.target.value as SortKey)}

            options={SORT_OPTIONS}

          />

        </div>

      </div>



      <div className="mb-4 flex flex-wrap gap-2">

        {STATUT_FILTERS.map((filter) => (

          <button

            key={filter.value}

            type="button"

            onClick={() => setStatutFilter(filter.value)}

            className={cn(

              "rounded-full px-4 py-2 text-sm font-medium transition-colors",

              statutFilter === filter.value

                ? "bg-primary text-white shadow-sm"

                : "bg-card text-muted border border-border hover:text-foreground",

            )}

          >

            {filter.label}

            <span className="ml-1.5 opacity-80">

              (

              {filter.value === "all"

                ? counts.all

                : filter.value === "PUBLIE"

                  ? counts.publie

                  : counts.archive}

              )

            </span>

          </button>

        ))}

      </div>



      {error && (

        <Alert variant="error" className="mb-4">

          {error}

        </Alert>

      )}

      {success && (

        <Alert variant="success" className="mb-4">

          {success}

        </Alert>

      )}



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

              {filteredLivres.map((livre) => {

                const isArchived = livre.statut === "ARCHIVE";

                return (

                  <tr

                    key={livre.id}

                    className={cn(

                      "border-t border-border",

                      isArchived && "bg-zinc-50/80 dark:bg-zinc-900/20",

                    )}

                  >

                    <td className="px-4 py-3">

                      <div className="flex items-center gap-3">

                        <BookCover

                          src={livre.couvertureUrl}

                          alt=""

                          variant="thumb"

                        />

                        <div>

                          <p className="font-medium">{livre.titre}</p>

                          <p className="text-xs text-muted">{livre.format}</p>

                          {isArchived && livre.deletedAt && (

                            <p className="text-xs text-muted mt-0.5">

                              Archivé le {formatDateShort(livre.deletedAt)}

                            </p>

                          )}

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

                      <div className="flex flex-wrap justify-end gap-2">

                        <Link href={`/admin/livres/${livre.id}`}>

                          <Button variant="secondary" size="sm">

                            Modifier

                          </Button>

                        </Link>

                        {isArchived ? (

                          <Button

                            variant="secondary"

                            size="sm"

                            loading={restoring === livre.id}

                            onClick={() => setRestoreTarget(livre)}

                          >

                            Désarchiver

                          </Button>

                        ) : (

                          <Button

                            variant="danger"

                            size="sm"

                            loading={archiving === livre.id}

                            onClick={() => setArchiveTarget(livre)}

                          >

                            Archiver

                          </Button>

                        )}

                      </div>

                    </td>

                  </tr>

                );

              })}

              {filteredLivres.length === 0 && (

                <tr className="border-t border-border">

                  <td className="px-4 py-8 text-center text-muted" colSpan={5}>

                    {statutFilter === "ARCHIVE"

                      ? "Aucun livre archivé pour le moment."

                      : "Aucun livre ne correspond à votre recherche."}

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>



      <ArchiveLivreModal

        open={!!archiveTarget}

        livreTitre={archiveTarget?.titre}

        loading={!!archiveTarget && archiving === archiveTarget.id}

        onConfirm={confirmArchiver}

        onCancel={() => setArchiveTarget(null)}

      />



      <ConfirmModal

        open={!!restoreTarget}

        title="Désarchiver ce livre ?"

        description={

          restoreTarget

            ? `« ${restoreTarget.titre} » sera de nouveau visible dans le catalogue et disponible à l'achat. Les lecteurs qui l'avaient déjà acheté n'ont jamais perdu leur accès.`

            : ""

        }

        confirmLabel="Désarchiver"

        cancelLabel="Annuler"

        loading={!!restoreTarget && restoring === restoreTarget.id}

        onConfirm={confirmDesarchiver}

        onCancel={() => setRestoreTarget(null)}

      />

    </div>

  );

}


