import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Alert({
  children,
  variant = "info",
  className,
}: {
  children: ReactNode;
  variant?: "info" | "success" | "error" | "warning";
  className?: string;
}) {
  const styles = {
    info: "bg-primary/10 text-primary border-primary/20",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    error: "bg-red-50 text-red-800 border-red-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
  };
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        styles[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
