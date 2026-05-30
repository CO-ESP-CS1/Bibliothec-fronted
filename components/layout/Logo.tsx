import { SITE_NAME } from "@/lib/brand";
import Link from "next/link";
import { LogoEmblem } from "./LogoIcon";

type LogoProps = {
  className?: string;
  heightClass?: string;
  /** Icône seule (sans texte) — favicon, petits espaces */
  iconOnly?: boolean;
};

export function Logo({
  className,
  heightClass = "h-10 sm:h-12",
  iconOnly = false,
}: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center gap-1 transition-opacity hover:opacity-90 ${className ?? ""}`}
      aria-label={SITE_NAME}
    >
      <LogoEmblem className={`${heightClass} w-auto shrink-0`} />
      {!iconOnly && (
        <span className="flex min-w-0 flex-col leading-tight text-foreground font-[Times_New_Roman,Times,serif]">
          <span className="truncate font-bold uppercase tracking-wide text-[0.62rem] sm:text-[0.7rem]">
            Soleil d&apos;Afrik
          </span>
          <span className="truncate uppercase tracking-[0.28em] text-muted text-[0.52rem] sm:text-[0.58rem]">
            Éditions
          </span>
        </span>
      )}
    </Link>
  );
}
