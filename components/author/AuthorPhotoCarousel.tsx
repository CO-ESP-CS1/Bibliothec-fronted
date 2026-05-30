"use client";

import { AUTHOR_PHOTOS } from "@/lib/author";
import Image from "next/image";
import { useCallback, useState } from "react";

export function AuthorPhotoCarousel() {
  const [index, setIndex] = useState(0);
  const total = AUTHOR_PHOTOS.length;

  const goTo = useCallback(
    (next: number) => {
      setIndex((current) => (next + total) % total);
    },
    [total],
  );

  const photo = AUTHOR_PHOTOS[index];

  return (
    <div className="mx-auto w-full max-w-[220px]">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-md">
        <div className="flex h-[280px] items-center justify-center bg-gradient-to-b from-background to-card px-3 py-4 sm:h-[300px]">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={180}
            height={280}
            className="max-h-[240px] w-auto max-w-full object-contain sm:max-h-[260px]"
            priority={index === 0}
            sizes="220px"
          />
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background"
              aria-label="Photo précédente"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background"
              aria-label="Photo suivante"
            >
              ›
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {AUTHOR_PHOTOS.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setIndex(i)}
              className={`size-2 rounded-full transition-colors ${
                i === index ? "bg-primary" : "bg-border hover:bg-muted"
              }`}
              aria-label={`Afficher la photo ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
