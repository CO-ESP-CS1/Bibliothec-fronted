export function formatPrix(montant: number, devise = "XAF"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: devise,
    maximumFractionDigits: 0,
  }).format(montant);
}

function parseDate(
  date: string | number | Date | null | undefined,
): Date | null {
  if (date == null || date === "") return null;
  const parsed = date instanceof Date ? date : new Date(date);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(
  date: string | number | Date | null | undefined,
  fallback = "—",
): string {
  const parsed = parseDate(date);
  if (!parsed) return fallback;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function formatDateShort(
  date: string | number | Date | null | undefined,
  fallback = "—",
): string {
  const parsed = parseDate(date);
  if (!parsed) return fallback;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function statutLabel(statut: string): string {
  const map: Record<string, string> = {
    EN_ATTENTE: "En attente de paiement",
    PAIEMENT_SOUMIS: "Preuve soumise",
    SUCCES: "Payé",
    ECHEC: "Refusé / échoué",
    PUBLIE: "Publié",
    ARCHIVE: "Archivé",
  };
  return map[statut] ?? statut;
}

export function statutColor(statut: string): string {
  const map: Record<string, string> = {
    EN_ATTENTE: "bg-amber-100 text-amber-800",
    PAIEMENT_SOUMIS: "bg-blue-100 text-blue-800",
    SUCCES: "bg-emerald-100 text-emerald-800",
    ECHEC: "bg-red-100 text-red-800",
    PUBLIE: "bg-emerald-100 text-emerald-800",
    ARCHIVE: "bg-zinc-100 text-zinc-600",
  };
  return map[statut] ?? "bg-zinc-100 text-zinc-600";
}

export function typePaiementLabel(type: string): string {
  return type === "EXTERNE" ? "Virement international" : "Mobile Money";
}

export function roleLabel(role: string) {
  return role === "ADMIN" ? "Administrateur" : "Lecteur";
}
