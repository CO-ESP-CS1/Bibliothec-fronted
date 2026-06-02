"use client";

import { BookCover } from "@/components/books/BookCover";
import type { ReactNode } from "react";
import type { LivrePublic } from "@/lib/types";
import { displayLivreAuteur } from "@/lib/author";
import { SITE_NAME } from "@/lib/brand";
import { whatsAppPhysicalBookUrl } from "@/lib/whatsapp";
import { formatDateShort, formatPrix } from "@/lib/utils";
import Link from "next/link";
import { Button } from "../ui/Button";

function formatLabel(format: LivrePublic["format"]): string {
  const labels: Record<LivrePublic["format"], string> = {
    PDF: "E-book",
    EPUB: "EPUB",
    MOBI: "MOBI",
  };
  return labels[format];
}

function StatCell({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1 px-2 py-3 text-center">
      <div className="text-primary">{icon}</div>
      <span className="line-clamp-2 text-sm font-semibold leading-tight text-foreground">
        {value}
      </span>
      <span className="text-[11px] leading-tight text-muted">{label}</span>
    </div>
  );
}

function IconBook() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 4h9a3 3 0 0 1 3 3v14l-4-2-4 2V7a3 3 0 0 0-3-3H5V4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M5 6H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconPages() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 4h10M7 8h10M7 12h6M7 16h8M7 20h5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 3v4M16 3v4M4 10h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconTag() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 12V6a2 2 0 0 1 2-2h6l8 8-8 8-8-8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="1.5" fill="currentColor" />
    </svg>
  );
}

export interface BookDetailViewProps {
  livre: LivrePublic;
  possede: boolean;
  checkingOwnership: boolean;
  isLoggedIn: boolean;
  onAcheter: () => void;
  onLire: () => void;
}

export function BookDetailView({
  livre,
  possede,
  checkingOwnership,
  isLoggedIn,
  onAcheter,
  onLire,
}: BookDetailViewProps) {
  const pagesLabel =
    livre.nombrePages != null ? String(livre.nombrePages) : "—";
  const yearLabel =
    livre.anneePublication != null ? String(livre.anneePublication) : "—";
  const categoryLabel = livre.categorie?.nom ?? "—";

  return (
    <div className="pb-12">
      <div className="mx-auto max-w-lg px-4 py-4 sm:py-6 md:max-w-2xl">
        <Link
          href="/"
          className="mb-4 inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-card"
          aria-label="Retour au catalogue"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M14 6l-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>

        <div className="flex gap-4">
          <div className="w-[108px] shrink-0 sm:w-[120px]">
            <BookCover
              src={livre.couvertureUrl}
              alt={livre.titre}
              variant="detail"
              wrapClassName="rounded-xl shadow-md ring-1 ring-border"
            />
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <h1 className="font-serif text-xl font-bold leading-snug text-foreground sm:text-2xl">
              {livre.titre}
            </h1>
            {livre.categorie && (
              <p className="mt-1.5 text-sm text-muted">{livre.categorie.nom}</p>
            )}
            <p className="mt-2 text-sm font-medium text-primary">
              {livre.auteur?.trim() ? (
                <span>{livre.auteur}</span>
              ) : (
                <Link href="/auteur" className="hover:underline">
                  {displayLivreAuteur(livre.auteur)}
                </Link>
              )}
              <span className="text-muted font-normal">
                {" "}
                · {formatLabel(livre.format)} · {SITE_NAME}
              </span>
            </p>
            {livre.anneePublication && (
              <p className="mt-1 text-xs text-muted">
                Publié en {livre.anneePublication}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex divide-x divide-border rounded-xl border border-border bg-card">
          <StatCell
            icon={<IconBook />}
            value={formatLabel(livre.format)}
            label="Format"
          />
          <StatCell icon={<IconPages />} value={pagesLabel} label="Pages" />
          <StatCell icon={<IconCalendar />} value={yearLabel} label="Année" />
          <StatCell icon={<IconTag />} value={categoryLabel} label="Catégorie" />
        </div>

        <div className="mt-5">
          {possede ? (
            <Button
              size="lg"
              onClick={onLire}
              className="h-12 w-full rounded-full text-base font-semibold"
            >
              Lire dans ma bibliothèque
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={onAcheter}
              loading={checkingOwnership}
              className="h-12 w-full rounded-full text-base font-semibold"
            >
              {isLoggedIn
                ? `Obtenir pour ${formatPrix(livre.prix, livre.devise)}`
                : "Se connecter pour acheter"}
            </Button>
          )}
          {!possede && (
            <p className="mt-3 text-center text-xs text-muted">
              Paiement Mobile Money · MTN / Airtel
            </p>
          )}

          <a
            href={whatsAppPhysicalBookUrl(livre.titre)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 text-base font-semibold text-[#128C7E] transition-colors hover:bg-[#25D366]/20"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
            </svg>
            Contacter sur WhatsApp
          </a>
          <p className="mt-2 text-center text-xs text-muted">
            Version physique du livre
          </p>
        </div>

        {livre.resume && (
          <section className="mt-8">
            <h2 className="text-lg font-semibold text-foreground">À propos</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{livre.resume}</p>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-foreground">Détails</h2>
          <dl className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-muted">Auteur</dt>
              <dd>
                {livre.auteur?.trim() ? (
                  <span className="font-medium text-foreground text-right">{livre.auteur}</span>
                ) : (
                  <Link
                    href="/auteur"
                    className="font-medium text-primary text-right hover:underline"
                  >
                    {displayLivreAuteur(livre.auteur)}
                  </Link>
                )}
              </dd>
            </div>
            <DetailRow label="Format" value={formatLabel(livre.format)} />
            <DetailRow label="Éditeur" value={SITE_NAME} />
            <DetailRow
              label="Prix"
              value={possede ? "Déjà acheté" : formatPrix(livre.prix, livre.devise)}
            />
            {livre.nombrePages != null && (
              <DetailRow label="Nombre de pages" value={String(livre.nombrePages)} />
            )}
            {livre.anneePublication != null && (
              <DetailRow
                label="Année de publication"
                value={String(livre.anneePublication)}
              />
            )}
            {livre.categorie && (
              <DetailRow label="Catégorie" value={livre.categorie.nom} />
            )}
            <DetailRow label="Ajouté au catalogue" value={formatDateShort(livre.createdAt)} />
          </dl>
        </section>

        <Link
          href="/"
          className="mt-8 inline-block text-sm font-medium text-primary hover:underline"
        >
          ← Retour au catalogue
        </Link>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-foreground text-right">{value}</dd>
    </div>
  );
}
