import { AUTHOR } from "@/lib/author";
import { SITE_NAME } from "@/lib/brand";
import Link from "next/link";
import { AuthorPhotoCarousel } from "./AuthorPhotoCarousel";
import { Button } from "../ui/Button";

export function AuthorProfile() {
  return (
    <div className="pb-16">
      <div className="border-b border-border bg-card/60">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {SITE_NAME}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">
            {AUTHOR.name}
          </h1>
          <p className="mt-2 text-base text-muted sm:text-lg">{AUTHOR.role}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,260px)_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <AuthorPhotoCarousel />
            <div className="mt-6 rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-sm leading-relaxed text-muted">
                Retrouvez les ouvrages de {AUTHOR.name} sur le catalogue
                numérique {SITE_NAME}.
              </p>
              <p className="mt-3 text-sm text-muted">
                Contacter {AUTHOR.name.split(" ").slice(-2).join(" ")} :
              </p>
              <a
                href={`mailto:${AUTHOR.contactEmail}`}
                className="mt-1 inline-block text-sm font-medium text-primary hover:underline"
              >
                {AUTHOR.contactEmail}
              </a>
              <Link href="/" className="mt-4 inline-block">
                <Button size="sm" className="w-full sm:w-auto">
                  Voir le catalogue
                </Button>
              </Link>
            </div>
          </aside>

          <article className="min-w-0">
            <p className="text-lg leading-relaxed text-foreground sm:text-xl sm:leading-relaxed">
              {AUTHOR.lead}
            </p>

            <div className="mt-10 space-y-8">
              {AUTHOR.highlights.map((block) => (
                <section
                  key={block.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7"
                >
                  <h2 className="font-serif text-xl font-semibold text-foreground">
                    {block.title}
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {block.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-[15px] leading-relaxed text-muted"
                      >
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
