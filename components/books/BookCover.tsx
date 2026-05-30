"use client";

import { resolveMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import { useState } from "react";

type BookCoverVariant = "card" | "row" | "detail" | "library" | "thumb";

const variantStyles: Record<
  BookCoverVariant,
  { outer?: string; wrap: string; img: string; placeholder: string }
> = {
  card: {
    wrap: "aspect-[3/4] w-full overflow-hidden bg-primary/5",
    img: "h-full w-full object-cover",
    placeholder: "text-6xl",
  },
  row: {
    wrap: "aspect-[2/3] w-full overflow-hidden bg-primary/5",
    img: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105",
    placeholder: "text-4xl",
  },
  detail: {
    wrap: "aspect-[2/3] w-full overflow-hidden bg-primary/5",
    img: "h-full w-full object-cover",
    placeholder: "text-4xl",
  },
  library: {
    outer:
      "flex w-[5.5rem] shrink-0 self-stretch sm:block sm:w-[7.5rem] sm:self-auto",
    wrap:
      "relative h-full min-h-[6.5rem] w-full overflow-hidden rounded-xl bg-background shadow-md ring-1 ring-border sm:aspect-[2/3] sm:h-auto sm:min-h-0",
    img: "block h-full w-full object-cover",
    placeholder: "text-2xl sm:text-3xl",
  },
  thumb: {
    wrap: "size-10 overflow-hidden rounded bg-primary/5",
    img: "h-full w-full object-cover",
    placeholder: "text-lg",
  },
};

export function BookCover({
  src,
  alt = "",
  variant = "card",
  className,
  wrapClassName,
}: {
  src: string | null | undefined;
  alt?: string;
  variant?: BookCoverVariant;
  className?: string;
  wrapClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = resolveMediaUrl(src);
  const styles = variantStyles[variant];
  const showImage = Boolean(url) && !failed;

  const inner = (
    <div className={cn(styles.wrap, wrapClassName)}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url!}
          alt={alt}
          className={cn(styles.img, className)}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center bg-primary/5",
            styles.placeholder,
          )}
          aria-hidden={!alt}
        >
          📖
        </div>
      )}
    </div>
  );

  if (styles.outer) {
    return <div className={styles.outer}>{inner}</div>;
  }

  return inner;
}
