/** Normalise pour recherche : sans accents, minuscules, espaces unifiés. */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[''´`]/g, "'")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchTokens(query: string): string[] {
  return normalizeSearchText(query).split(" ").filter(Boolean);
}

/** Tous les mots de la requête doivent apparaître (partiellement) dans le texte. */
export function matchesSearch(text: string, query: string): boolean {
  const tokens = searchTokens(query);
  if (tokens.length === 0) return true;
  const normText = normalizeSearchText(text);
  return tokens.every((token) => normText.includes(token));
}

export function matchesAnySearchField(
  fields: (string | null | undefined)[],
  query: string,
): boolean {
  if (!searchTokens(query).length) return true;
  return fields.some((field) => field && matchesSearch(field, query));
}

function scoreField(normText: string, query: string, weight: number): number {
  const tokens = searchTokens(query);
  const normQuery = normalizeSearchText(query);
  if (!normText || tokens.length === 0) return 0;

  if (normText === normQuery) return 100 * weight;
  if (normText.startsWith(normQuery)) return 80 * weight;
  if (tokens.every((t) => normText.includes(t))) return 50 * weight;
  if (tokens.some((t) => normText.includes(t))) return 15 * weight;
  return 0;
}

export function scoreSearchMatch(
  fields: { text: string; weight: number }[],
  query: string,
): number {
  return fields.reduce(
    (total, { text, weight }) =>
      total + scoreField(normalizeSearchText(text), query, weight),
    0,
  );
}

export interface LivreSearchable {
  titre: string;
  auteur?: string | null;
  resume?: string | null;
  categorie?: { nom: string } | null;
}

export function filterLivresBySearch<T extends LivreSearchable>(
  livres: T[],
  query: string,
): T[] {
  const q = query.trim();
  if (!q) return livres;

  return livres
    .map((livre) => ({
      livre,
      score: scoreSearchMatch(
        [
          { text: livre.titre, weight: 3 },
          { text: livre.auteur ?? "", weight: 2 },
          { text: livre.resume ?? "", weight: 1 },
          { text: livre.categorie?.nom ?? "", weight: 1.5 },
        ],
        q,
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ livre }) => livre);
}

export interface BibliothequeSearchable {
  livre: {
    titre: string;
    auteur?: string | null;
    format?: string;
    categorie?: { nom: string };
  };
}

export function filterBibliothequeBySearch<T extends BibliothequeSearchable>(
  items: T[],
  query: string,
  defaultAuteur: string,
): T[] {
  const q = query.trim();
  if (!q) return items;

  return items
    .map((item) => {
      const auteur = item.livre.auteur?.trim() || defaultAuteur;
      return {
        item,
        score: scoreSearchMatch(
          [
            { text: item.livre.titre, weight: 3 },
            { text: auteur, weight: 2 },
            { text: item.livre.categorie?.nom ?? "", weight: 1.5 },
            { text: item.livre.format ?? "", weight: 0.5 },
          ],
          q,
        ),
      };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}
