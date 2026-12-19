"use client";



import { AuthGuard } from "@/components/auth/AuthGuard";
import { EnSavoirPlusBibliothequeButton } from "@/components/bibliotheque/MaBibliothequeGuide";
import { BookCover } from "@/components/books/BookCover";

import { Alert } from "@/components/ui/Alert";


import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import { Spinner } from "@/components/ui/Spinner";

import { achatsApi, lectureApi } from "@/lib/api";

import { useAuth } from "@/lib/auth";

import {

  getBibliothequeCache,

  listOfflineBooks,

  saveBibliothequeCache,

  type OfflineBookRecord,

} from "@/lib/offline-store";

import { useOfflineBookIds } from "@/lib/use-offline-books";

import { useOnlineStatus } from "@/lib/use-online-status";
import { SITE_NAME } from "@/lib/brand";
import { displayLivreAuteur, AUTHOR_NAME } from "@/lib/author";
import { filterBibliothequeBySearch } from "@/lib/search";

import type { BibliothequeItem } from "@/lib/types";

import { formatDateShort } from "@/lib/utils";

import Link from "next/link";

import { useRouter } from "next/navigation";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";



function offlineItemFromRecord(

  record: OfflineBookRecord,

  bibCache: BibliothequeItem[],

): BibliothequeItem {

  const fromCache = bibCache.find((i) => i.livre.id === record.livreId);

  if (fromCache) return fromCache;

  return {

    achatId: record.achatId,

    acheteLe: (() => {
      const d = new Date(record.cachedAt);
      return Number.isNaN(d.getTime())
        ? new Date().toISOString()
        : d.toISOString();
    })(),

    livre: {

      id: record.livreId,

      titre: record.titre,

      auteur: null,

      resume: null,

      couvertureUrl: null,

      format: record.format as BibliothequeItem["livre"]["format"],

      nombrePages: null,

      anneePublication: null,

    },

  };

}



function BibliothequeContent() {

  const { token, user } = useAuth();

  const router = useRouter();

  const isOnline = useOnlineStatus();

  const { offlineIds, refreshOffline } = useOfflineBookIds(user?.id);

  const [items, setItems] = useState<BibliothequeItem[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [readingId, setReadingId] = useState<string | null>(null);

  const [readError, setReadError] = useState("");
  const [query, setQuery] = useState("");



  const load = useCallback(async () => {

    if (!token || !user?.id) return;



    setLoading(true);

    setError("");



    if (!isOnline) {

      try {

        const [bibCache, offlineBooks] = await Promise.all([

          getBibliothequeCache(user.id),

          listOfflineBooks(user.id),

        ]);

        await refreshOffline();

        setItems(offlineBooks.map((b) => offlineItemFromRecord(b, bibCache)));

      } catch {

        setError("Impossible de charger vos livres enregistrés.");

      } finally {

        setLoading(false);

      }

      return;

    }



    try {

      const data = await achatsApi.bibliotheque(token);

      setItems(data);

      await saveBibliothequeCache(user.id, data);

      await refreshOffline();

    } catch (err) {

      const [bibCache, offlineBooks] = await Promise.all([

        getBibliothequeCache(user.id),

        listOfflineBooks(user.id),

      ]);

      await refreshOffline();



      if (bibCache.length > 0) {

        setItems(bibCache);

      } else if (offlineBooks.length > 0) {

        setItems(offlineBooks.map((b) => offlineItemFromRecord(b, [])));

      } else {

        setError(err instanceof Error ? err.message : "Erreur de chargement");

      }

    } finally {

      setLoading(false);

    }

  }, [token, user?.id, isOnline, refreshOffline]);



  useEffect(() => {

    load();

  }, [load]);



  async function handleLireOnline(item: BibliothequeItem) {

    if (!token || !isOnline) return;

    setReadingId(item.achatId);

    setReadError("");

    try {

      const lien = await lectureApi.genererLien(token, item.achatId);

      const tokenPart = lien.urlAcces.split("/").pop() ?? lien.token;

      router.push(

        `/lecture/${tokenPart}?achatId=${item.achatId}&livreId=${item.livre.id}`,

      );

    } catch (err) {

      setReadError(err instanceof Error ? err.message : "Impossible d'ouvrir le livre");

      setReadingId(null);

    }

  }



  function handleLireOffline(livreId: string) {

    const url = `/lecture/hors-ligne?livreId=${encodeURIComponent(livreId)}`;
    // Sans connexion, la navigation interne échouerait : on ouvre la page en cache.
    if (isOnline) router.push(url);
    else window.location.assign(url);

  }



  const displayItems = useMemo(() => {
    const source = isOnline
      ? items
      : items.filter((item) => offlineIds.has(item.livre.id));
    return filterBibliothequeBySearch(source, query, AUTHOR_NAME);
  }, [items, isOnline, offlineIds, query]);



  return (

    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

      <h1 className="font-serif text-3xl font-bold text-primary mb-2">Ma bibliothèque</h1>

      <p className="text-muted mb-2">

        {isOnline

          ? "Vos livres achetés. Une première lecture en ligne enregistre le livre pour la lecture hors ligne."

          : "Mode hors ligne — vos livres enregistrés sur cet appareil."}

      </p>
      <div className="mb-4">
        <EnSavoirPlusBibliothequeButton />
      </div>
      <div className="mb-6">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par titre, auteur, catégorie…"
          aria-label="Rechercher un livre"
        />
      </div>



      {!isOnline && (

        <Alert variant="warning" className="mb-6">

          Vous êtes hors ligne. Seuls les livres déjà téléchargés sur cet appareil sont

          disponibles. Ouvrez un livre en ligne une première fois pour l&apos;enregistrer.

        </Alert>

      )}



      {readError && <Alert variant="error" className="mb-6">{readError}</Alert>}

      {error && <Alert variant="error" className="mb-6">{error}</Alert>}



      {loading ? (

        <div className="flex justify-center py-20">

          <Spinner className="size-10" />

        </div>

      ) : displayItems.length === 0 ? (

        <div className="text-center py-20 bg-card rounded-2xl border border-border">

          <p className="text-5xl mb-4">📚</p>

          <p className="text-muted mb-4">

            {query.trim()
              ? "Aucun livre ne correspond à votre recherche."
              : isOnline

              ? "Vous n'avez pas encore de livres."

              : "Aucun livre enregistré localement. Connectez-vous à internet et ouvrez un livre une première fois pour le télécharger."}

          </p>

          {isOnline && (

            <Link href="/">

              <Button>Parcourir le catalogue</Button>

            </Link>

          )}

        </div>

      ) : (

        <div className="grid gap-4">

          {displayItems.map((item) => {

            const offline = offlineIds.has(item.livre.id);

            return (

              <article

                key={item.achatId}

                className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6"

              >

                <div className="flex items-stretch gap-3 sm:items-start sm:gap-4">
                  <BookCover
                    src={item.livre.couvertureUrl}
                    alt={item.livre.titre}
                    variant="library"
                  />

                  <div className="flex-1 min-w-0">

                    {item.livre.categorie && (
                      <p className="text-sm text-muted">{item.livre.categorie.nom}</p>
                    )}
                    <h2 className="break-words font-serif text-xl font-bold leading-tight sm:text-2xl">
                      {item.livre.titre}
                    </h2>
                    <p className="mt-1 text-sm leading-snug">
                      <span className="block break-words font-semibold text-primary sm:inline">
                        {displayLivreAuteur(item.livre.auteur)}
                      </span>
                      <span className="block break-words text-muted sm:inline"> · {item.livre.format} · {SITE_NAME}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Publié en {item.livre.anneePublication ?? "Date non renseignée"}
                    </p>
                    {isOnline && (
                      <p className="mt-1 text-xs text-muted">
                        Acheté le {formatDateShort(item.acheteLe)}
                      </p>
                    )}

                  </div>
                </div>

                <div className="mt-4 flex divide-x divide-border rounded-2xl border border-border bg-background/60">
                  <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1.5 py-2 text-center sm:px-2">
                    <span className="text-[11px] text-muted">Format</span>
                    <span className="text-xs font-semibold text-foreground sm:text-sm">{item.livre.format}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1.5 py-2 text-center sm:px-2">
                    <span className="text-[11px] text-muted">Pages</span>
                    <span className="text-xs font-semibold text-foreground sm:text-sm">
                      {item.livre.nombrePages ?? "—"}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1.5 py-2 text-center sm:px-2">
                    <span className="text-[11px] text-muted">Statut</span>
                    <span className="text-xs font-semibold text-foreground sm:text-sm">
                      {offline ? "Hors ligne" : "En ligne"}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex flex-col justify-end gap-2 shrink-0 sm:mt-0 sm:min-w-[160px]">

                  {isOnline && (

                    <Button

                      onClick={() => handleLireOnline(item)}

                      loading={readingId === item.achatId}

                      className="h-11 w-full rounded-full"

                    >

                      Lire

                    </Button>

                  )}

                  {offline ? (

                    <Button

                      variant={isOnline ? "secondary" : "primary"}

                      onClick={() => handleLireOffline(item.livre.id)}

                      className="h-11 w-full rounded-full"

                    >

                      {isOnline ? "Lire hors ligne" : "Lire"}

                    </Button>

                  ) : (

                    !isOnline && (

                      <p className="text-xs text-muted text-center">

                        Non téléchargé sur cet appareil

                      </p>

                    )

                  )}

                </div>

              </article>

            );

          })}

        </div>

      )}

    </div>

  );

}



export default function BibliothequePage() {

  return (

    <Suspense>

      <AuthGuard>

        <BibliothequeContent />

      </AuthGuard>

    </Suspense>

  );

}


