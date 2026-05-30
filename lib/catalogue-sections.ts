import { catalogueApi } from "@/lib/api";
import type { LivrePublic } from "@/lib/types";

export const BOOKS_PER_SECTION = 10;

const API_PAGE_LIMIT = 50;

export interface CatalogueSection {
  id: string;
  categoryId: string;
  title: string;
  livres: LivrePublic[];
}

export async function fetchAllLivres(params?: {
  categorieId?: string;
  recherche?: string;
  /** Limite optionnelle (ex. section « À découvrir »). */
  maxBooks?: number;
}): Promise<LivrePublic[]> {
  const all: LivrePublic[] = [];
  let page = 1;
  const { maxBooks, ...apiParams } = params ?? {};

  while (true) {
    const res = await catalogueApi.livres({
      ...apiParams,
      limit: API_PAGE_LIMIT,
      page,
    });
    all.push(...res.data);
    if (maxBooks && all.length >= maxBooks) {
      return all.slice(0, maxBooks);
    }
    if (page >= res.pagination.pages) break;
    page += 1;
  }

  return all;
}

export function chunkLivres<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/** Découpe une liste en sections horizontales de `booksPerSection` livres max. */
export function livresToSections(
  categoryId: string,
  baseTitle: string,
  livres: LivrePublic[],
  booksPerSection = BOOKS_PER_SECTION,
): CatalogueSection[] {
  const chunks = chunkLivres(livres, booksPerSection);
  return chunks.map((chunk, index) => ({
    id: `${categoryId}-${index}`,
    categoryId,
    title:
      chunks.length === 1
        ? baseTitle
        : index === 0
          ? baseTitle
          : `${baseTitle} — partie ${index + 1}`,
    livres: chunk,
  }));
}
