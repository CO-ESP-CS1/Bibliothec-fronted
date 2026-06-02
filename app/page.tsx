"use client";

import { BookRowCard } from "@/components/books/BookRowCard";
import { BookSection } from "@/components/books/BookSection";
import { CatalogueSearchBar } from "@/components/catalogue/CatalogueSearchBar";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { catalogueApi } from "@/lib/api";
import {
  type CatalogueSection,
  fetchAllLivres,
  livresToSections,
} from "@/lib/catalogue-sections";
import { filterLivresBySearch } from "@/lib/search";
import { useAuth } from "@/lib/auth";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { Categorie, LivrePublic, Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function HomePage() {
  const isOnline = useOnlineStatus();
  const { user } = useAuth();
  const router = useRouter();
  const [sections, setSections] = useState<CatalogueSection[]>([]);
  const [searchSections, setSearchSections] = useState<CatalogueSection[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedLivres, setExpandedLivres] = useState<LivrePublic[]>([]);
  const [expandedPagination, setExpandedPagination] = useState<Pagination | null>(null);
  const [expandedPage, setExpandedPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [recherche, setRecherche] = useState("");
  const [searchResults, setSearchResults] = useState<LivrePublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedLoading, setExpandedLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOnline && user) {
      router.replace("/bibliotheque");
    }
  }, [isOnline, user, router]);

  const loadSections = useCallback(async () => {
    if (!isOnline) return;
    setLoading(true);
    setError("");
    try {
      const cats = await catalogueApi.categories();
      setCategories(cats);

      const [recentLivres, ...categoryLivresList] = await Promise.all([
        fetchAllLivres({ maxBooks: 50 }),
        ...cats.map((cat) => fetchAllLivres({ categorieId: cat.id })),
      ]);

      const built: CatalogueSection[] = [];

      if (recentLivres.length > 0) {
        built.push(...livresToSections("recent", "À découvrir", recentLivres));
      }

      cats.forEach((cat, index) => {
        const livres = categoryLivresList[index] ?? [];
        if (livres.length > 0) {
          built.push(...livresToSections(cat.id, cat.nom, livres));
        }
      });

      setSections(built);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [isOnline]);

  const loadExpandedCategory = useCallback(async (categoryId: string, page: number) => {
    if (!isOnline) return;
    setExpandedLoading(true);
    setError("");
    try {
      const res = await catalogueApi.livres({
        categorieId: categoryId === "recent" ? undefined : categoryId,
        page,
        limit: 12,
      });
      setExpandedLivres(res.data);
      setExpandedPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setExpandedLoading(false);
    }
  }, [isOnline]);

  const loadSearch = useCallback(async () => {
    if (!isOnline) return;
    if (!recherche.trim()) {
      setSearchResults([]);
      setSearchSections([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const allLivres = await fetchAllLivres();
      const livres = filterLivresBySearch(allLivres, recherche.trim());
      setSearchResults(livres);
      setSearchSections(
        livresToSections(
          "search",
          `Résultats pour « ${recherche.trim()} »`,
          livres,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de recherche");
    } finally {
      setLoading(false);
    }
  }, [recherche, isOnline]);

  useEffect(() => {
    if (!isOnline) {
      setLoading(false);
      setExpandedLoading(false);
      return;
    }
    if (recherche) {
      setExpandedCategory(null);
      loadSearch();
      return;
    }
    if (expandedCategory) {
      loadExpandedCategory(expandedCategory, expandedPage);
      return;
    }
    loadSections();
  }, [isOnline, recherche, expandedCategory, expandedPage, loadSearch, loadSections, loadExpandedCategory]);

  function handleSearchSubmit() {
    if (!isOnline || !searchInput.trim()) return;
    setRecherche(searchInput.trim());
    setExpandedCategory(null);
    setActiveTab("all");
  }

  function handleClearSearch() {
    setSearchInput("");
    setRecherche("");
    setSearchResults([]);
    setSearchSections([]);
  }

  function handleVoirTout(categoryId: string) {
    if (!isOnline) return;
    setExpandedCategory(categoryId);
    setExpandedPage(1);
    setRecherche("");
    setSearchInput("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBackToSections() {
    setExpandedCategory(null);
    setExpandedPage(1);
    setExpandedLivres([]);
    setExpandedPagination(null);
  }

  const visibleSections =
    activeTab === "all"
      ? sections
      : sections.filter((section) => section.categoryId === activeTab);

  const expandedTitle =
    expandedCategory === "recent"
      ? "À découvrir"
      : categories.find((cat) => cat.id === expandedCategory)?.nom ?? "Catalogue";

  return (
    <div className="pb-12">
      <div className="border-t border-primary/20 bg-gradient-to-b from-primary/10 via-brand-sun/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <OfflineBanner className="mb-5 max-w-2xl mx-auto" />

          <CatalogueSearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
            onClear={handleClearSearch}
            disabled={!isOnline}
            loading={Boolean(recherche && loading && recherche === searchInput.trim())}
          />

          {!recherche && !expandedCategory && categories.length > 0 && isOnline && (
            <div className="mt-6 flex gap-2 overflow-x-auto pb-1 max-w-4xl mx-auto catalog-scroll">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={cn(
                  "shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                  activeTab === "all"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-card/70 text-muted border border-border/60 hover:border-primary/25 hover:text-foreground",
                )}
              >
                Tout
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={cn(
                    "shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                    activeTab === cat.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-card/70 text-muted border border-border/60 hover:border-primary/25 hover:text-foreground",
                  )}
                >
                  {cat.nom}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6">
        {!isOnline ? (
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="text-center py-20 bg-card rounded-2xl border border-border mx-auto max-w-lg">
              <p className="text-5xl mb-4">📡</p>
              <h2 className="font-serif text-xl font-bold mb-2">Catalogue indisponible</h2>
              <p className="text-muted mb-6 text-sm">
                Reconnectez-vous à internet pour parcourir et acheter des livres.
              </p>
              {user ? (
                <Link href="/bibliotheque">
                  <Button>Accéder à Ma bibliothèque</Button>
                </Link>
              ) : (
                <p className="text-sm text-muted">
                  Connectez-vous une fois en ligne pour accéder à vos livres hors ligne.
                </p>
              )}
            </div>
          </div>
        ) : error ? (
          <Alert variant="error" className="mx-4 sm:mx-6 lg:mx-8 mb-6">
            {error}
          </Alert>
        ) : null}

        {isOnline && expandedCategory ? (
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={handleBackToSections}>
                ← Retour
              </Button>
              <h1 className="font-serif text-2xl font-bold">{expandedTitle}</h1>
            </div>

            {expandedLoading ? (
              <div className="flex justify-center py-20">
                <Spinner className="size-10" />
              </div>
            ) : expandedLivres.length === 0 ? (
              <div className="text-center py-20 text-muted">
                <p className="text-5xl mb-4">📭</p>
                <p>Aucun livre dans cette section.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-8">
                  {expandedLivres.map((livre) => (
                    <BookRowCard key={livre.id} livre={livre} className="w-full" />
                  ))}
                </div>

                {expandedPagination && expandedPagination.pages > 1 && (
                  <div className="flex items-center justify-center gap-4 mt-10">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={expandedPage <= 1}
                      onClick={() => setExpandedPage((p) => p - 1)}
                    >
                      Précédent
                    </Button>
                    <span className="text-sm text-muted">
                      Page {expandedPagination.page} / {expandedPagination.pages}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={expandedPage >= expandedPagination.pages}
                      onClick={() => setExpandedPage((p) => p + 1)}
                    >
                      Suivant
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : isOnline && recherche ? (
          loading ? (
            <div className="flex justify-center py-20">
              <Spinner className="size-10" />
            </div>
          ) : (
            <div>
              <div className="mb-4 flex items-center justify-between px-4 sm:px-6 lg:px-8">
                <h1 className="font-serif text-xl font-bold">
                  Résultats pour « {recherche} »
                </h1>
                <Button variant="ghost" size="sm" onClick={handleClearSearch}>
                  Effacer
                </Button>
              </div>
              {searchResults.length === 0 ? (
                <div className="text-center py-20 text-muted px-4">
                  <p className="text-5xl mb-4">📭</p>
                  <p>Aucun livre trouvé.</p>
                </div>
              ) : (
                searchSections.map((section) => (
                  <BookSection
                    key={section.id}
                    title={section.title}
                    livres={section.livres}
                  />
                ))
              )}
            </div>
          )
        ) : isOnline && loading ? (
          <div className="flex justify-center py-20">
            <Spinner className="size-10" />
          </div>
        ) : isOnline && visibleSections.length === 0 ? (
          <div className="text-center py-20 text-muted px-4">
            <p className="text-5xl mb-4">📭</p>
            <p>Aucun livre disponible pour le moment.</p>
          </div>
        ) : isOnline ? (
          visibleSections.map((section) => (
            <BookSection
              key={section.id}
              title={section.title}
              livres={section.livres}
              onVoirTout={() => handleVoirTout(section.categoryId)}
            />
          ))
        ) : null}
      </div>
    </div>
  );
}
