import { Button } from "@/components/ui/Button";
import { ARCHIVE_LIVRE_GUIDE } from "@/lib/admin-archivage";
import Link from "next/link";

export default function AdminArchivageGuidePage() {
  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <Link
          href="/admin/livres"
          className="text-sm text-muted hover:text-primary transition-colors"
        >
          ← Retour aux livres
        </Link>
        <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">
          {ARCHIVE_LIVRE_GUIDE.title}
        </h1>
        <p className="mt-3 text-muted leading-relaxed">{ARCHIVE_LIVRE_GUIDE.intro}</p>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/30 p-5">
        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200 leading-relaxed">
          {ARCHIVE_LIVRE_GUIDE.reassurance}
        </p>
      </div>

      <div className="space-y-6">
        {ARCHIVE_LIVRE_GUIDE.sections.map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <h2 className="font-semibold text-foreground">{section.title}</h2>
            <ul className="mt-3 space-y-2">
              {section.items.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-muted leading-relaxed">
                  <span className="text-primary shrink-0" aria-hidden>
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Link href="/admin/livres">
        <Button variant="secondary">Retour à la liste des livres</Button>
      </Link>
    </div>
  );
}
