"use client";

import { cn } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type FormEvent,
  type KeyboardEvent,
} from "react";

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function ClearIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

interface CatalogueSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export function CatalogueSearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  disabled = false,
  loading = false,
  className,
}: CatalogueSearchBarProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const hasValue = value.trim().length > 0;

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (disabled || !hasValue) return;
      onSubmit();
      inputRef.current?.blur();
    },
    [disabled, hasValue, onSubmit],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape" && hasValue) {
        e.preventDefault();
        onClear();
      }
    },
    [hasValue, onClear],
  );

  useEffect(() => {
    function onGlobalKey(e: globalThis.KeyboardEvent) {
      if (disabled) return;
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [disabled]);

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("w-full max-w-2xl mx-auto", className)}
      role="search"
    >
      <div
        className={cn(
          "group relative flex items-center gap-3 rounded-2xl border bg-card/80 backdrop-blur-sm",
          "shadow-sm transition-all duration-200",
          "border-border/80",
          !disabled &&
            "hover:border-primary/20 hover:shadow-md focus-within:border-primary/30 focus-within:shadow-md focus-within:ring-2 focus-within:ring-primary/15",
          disabled && "opacity-60 cursor-not-allowed",
        )}
      >
        <label htmlFor={inputId} className="sr-only">
          Rechercher dans le catalogue
        </label>

        <span className="pointer-events-none absolute left-4 text-muted transition-colors group-focus-within:text-primary">
          <SearchIcon className="size-5" />
        </span>

        <input
          ref={inputRef}
          id={inputId}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            disabled
              ? "Recherche indisponible hors ligne"
              : "Titre, auteur, mot-clé…"
          }
          className={cn(
            "min-w-0 flex-1 bg-transparent py-3.5 pl-12 pr-4 text-[15px] text-foreground",
            "placeholder:text-muted/70",
            "focus:outline-none",
            "disabled:cursor-not-allowed",
            hasValue && !disabled && "pr-24",
          )}
        />

        <div className="absolute right-2 flex items-center gap-1.5">
          {loading && (
            <span
              className="size-5 rounded-full border-2 border-primary/20 border-t-primary animate-spin"
              aria-hidden
            />
          )}

          {hasValue && !disabled && !loading && (
            <button
              type="button"
              onClick={onClear}
              className={cn(
                "flex size-8 items-center justify-center rounded-xl",
                "text-muted hover:bg-background hover:text-foreground",
                "transition-colors",
              )}
              aria-label="Effacer la recherche"
            >
              <ClearIcon className="size-4" />
            </button>
          )}

          {!disabled && (
            <kbd
              className={cn(
                "hidden sm:inline-flex h-7 min-w-7 items-center justify-center rounded-lg",
                "border border-border/80 bg-background/80 px-1.5",
                "text-[11px] font-medium text-muted/80",
                hasValue && "sr-only",
              )}
            >
              ↵
            </kbd>
          )}
        </div>
      </div>

      {!disabled && (
        <p className="mt-2.5 text-center text-xs text-muted/80 hidden sm:block">
          Appuyez sur{" "}
          <kbd className="rounded-md border border-border/70 bg-card px-1.5 py-0.5 font-mono text-[10px]">
            Entrée
          </kbd>{" "}
          pour lancer la recherche — accents et majuscules ignorés
          <span className="mx-2 text-border">·</span>
          <kbd className="rounded-md border border-border/70 bg-card px-1.5 py-0.5 font-mono text-[10px]">
            Ctrl K
          </kbd>{" "}
          pour rechercher
        </p>
      )}
    </form>
  );
}
