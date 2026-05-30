export function Spinner({ className = "size-8" }: { className?: string }) {
  return (
    <div
      className={`${className} border-2 border-primary/20 border-t-primary rounded-full animate-spin`}
      role="status"
      aria-label="Chargement"
    />
  );
}
