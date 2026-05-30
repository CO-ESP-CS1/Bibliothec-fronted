import { BookCover } from "@/components/books/BookCover";
import { formatPrix } from "@/lib/utils";
import type { LivrePublic } from "@/lib/types";
import Link from "next/link";
import { Badge } from "../ui/Badge";

export function BookCard({ livre }: { livre: LivrePublic }) {
  return (
    <Link
      href={`/livres/${livre.id}`}
      className="group flex flex-col bg-card rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 animate-fade-in"
    >
      <div className="relative bg-background overflow-hidden">
        <BookCover
          src={livre.couvertureUrl}
          alt={livre.titre}
          variant="card"
          className="group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 right-2">
          <Badge className="bg-card/90 text-foreground backdrop-blur-sm shadow-sm">
            {livre.format}
          </Badge>
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        {livre.categorie && (
          <span className="text-xs text-muted uppercase tracking-wide">
            {livre.categorie.nom}
          </span>
        )}
        <h3 className="font-serif text-lg font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {livre.titre}
        </h3>
        {livre.resume && (
          <p className="text-sm text-muted line-clamp-2 flex-1">{livre.resume}</p>
        )}
        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="text-lg font-semibold text-primary">
            {formatPrix(livre.prix, livre.devise)}
          </span>
          {livre.nombrePages && (
            <span className="text-xs text-muted">{livre.nombrePages} p.</span>
          )}
        </div>
      </div>
    </Link>
  );
}
