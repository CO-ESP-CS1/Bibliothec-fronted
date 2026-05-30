"use client";

import { cn } from "@/lib/utils";
import { useEffect, useId, useState, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const inputClassName = (error?: string, extra?: string) =>
  cn(
    "w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground",
    "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
    "transition-shadow",
    error && "border-red-400 focus:ring-red-200",
    extra,
  );

function IconEye({ hidden }: { hidden?: boolean }) {
  if (hidden) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M3 3l18 18M10.58 10.58A2 2 0 0 0 12 15a2 2 0 0 0 1.42-.58M9.88 5.1A10.94 10.94 0 0 1 12 5c5 0 9.27 3.11 11 7-1.02 2.28-2.87 4.18-5.12 5.23M6.12 6.12C4.09 7.56 2.57 9.58 1.5 12c1.73 3.89 6 7 10.5 7 1.55 0 3.03-.35 4.38-.98"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function resolveInputId(id: string | undefined, label: string | undefined, fallback: string) {
  return id ?? (label ? label.toLowerCase().replace(/\s/g, "-") : fallback);
}

function PasswordInput({
  label,
  error,
  className,
  id,
  ...props
}: Omit<InputProps, "type">) {
  const fallbackId = useId();
  const inputId = resolveInputId(id, label, fallbackId);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const inputType = mounted && showPassword ? "text" : "password";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={inputType}
          suppressHydrationWarning
          className={inputClassName(error, cn("pr-11", className))}
          {...props}
        />
        <button
          type="button"
          tabIndex={mounted ? 0 : -1}
          onClick={() => setShowPassword((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
          aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          <IconEye hidden={showPassword} />
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

function TextInput({ label, error, className, id, type, ...props }: InputProps) {
  const fallbackId = useId();
  const inputId = resolveInputId(id, label, fallbackId);

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={inputClassName(error, className)}
        {...props}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function Input({ type, ...props }: InputProps) {
  if (type === "password") {
    return <PasswordInput {...props} />;
  }

  return <TextInput type={type} {...props} />;
}
