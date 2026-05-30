import { BookCover } from "@/components/books/BookCover";
import { cn, formatPrix } from "@/lib/utils";
import type { LivrePublic } from "@/lib/types";
import Link from "next/link";

export function BookRowCard({
  livre,
  className,
}: {
  livre: LivrePublic;
  className?: string;
}) {
  return (
    <Link
      href={`/livres/${livre.id}`}
      className={cn(
        "group flex w-[132px] sm:w-[148px] shrink-0 flex-col snap-start",
        className,
      )}
    >
      <BookCover
        src={livre.couvertureUrl}
        alt={livre.titre}
        variant="row"
        wrapClassName="rounded-xl bg-background shadow-sm ring-1 ring-border/60 transition-shadow group-hover:shadow-md group-hover:ring-primary/30"
      />

      <h3 className="mt-2.5 line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:text-primary transition-colors">
        {livre.titre}
      </h3>

      {livre.categorie && (
        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{livre.categorie.nom}</p>
      )}

      <p className="mt-1.5 text-sm font-semibold text-foreground">
        {formatPrix(livre.prix, livre.devise)}
      </p>
    </Link>
  );
}
