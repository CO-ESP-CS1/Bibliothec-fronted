import type { LivrePublic } from "@/lib/types";
import { BookRowCard } from "./BookRowCard";

interface BookSectionProps {  title: string;
  livres: LivrePublic[];
  onVoirTout?: () => void;
}

export function BookSection({ title, livres, onVoirTout }: BookSectionProps) {
  if (livres.length === 0) return null;

  return (
    <section className="mb-8 sm:mb-10">
      <div className="mb-3 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <h2 className="text-base sm:text-lg font-semibold text-foreground line-clamp-2">
          {title}
        </h2>
        {onVoirTout && livres.length > 0 && (
          <button
            type="button"
            onClick={onVoirTout}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted transition-colors hover:border-primary/30 hover:text-primary"
            aria-label={`Voir tout : ${title}`}
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      <div className="overflow-x-auto pb-2 snap-x snap-mandatory catalog-scroll scroll-pl-4 sm:scroll-pl-6 lg:scroll-pl-8">
        <div className="inline-flex gap-4 pl-4 pr-4 sm:pl-6 sm:pr-6 lg:pl-8 lg:pr-8">
          {livres.map((livre) => (
            <BookRowCard key={livre.id} livre={livre} />
          ))}
          <div className="shrink-0 w-[1px]" aria-hidden />
        </div>
      </div>
    </section>
  );
}
