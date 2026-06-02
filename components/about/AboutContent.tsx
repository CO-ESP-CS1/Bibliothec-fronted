"use client";

import { ABOUT } from "@/lib/about";
import { AUTHOR_NAME } from "@/lib/author";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/brand";
import { Logo } from "@/components/layout/Logo";
import Link from "next/link";
import { useState } from "react";
import { Button } from "../ui/Button";

export function AboutContent() {
  const [activeTab, setActiveTab] = useState<(typeof ABOUT.tabs)[number]["id"]>(
    ABOUT.tabs[0].id,
  );
  const activeTabContent =
    ABOUT.tabs.find((tab) => tab.id === activeTab) ?? ABOUT.tabs[0];

  return (
    <div className="pb-16">
      <div className="border-b border-border bg-card/60">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            À propos
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">
            {SITE_NAME}
          </h1>
          <p className="mt-2 text-base text-muted sm:text-lg">{ABOUT.subtitle}</p>
          <p className="mt-1 text-sm text-muted/90">{SITE_TAGLINE}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,240px)_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-6 shadow-sm">
              <Logo heightClass="h-14 sm:h-16" />
              <div className="mt-5 w-full border-t border-border pt-5 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Auteur fondateur
                </p>
                <p className="mt-2 font-serif text-lg font-bold text-foreground">
                  {ABOUT.authorCard.name}
                </p>
                <p className="mt-1 text-xs text-muted">{ABOUT.authorCard.role}</p>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {ABOUT.authorCard.teaser}
                </p>
              </div>
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-1">
              {ABOUT.values.map((item) => (
                <li
                  key={item.label}
                  className="rounded-xl border border-border bg-background/80 px-4 py-3"
                >
                  <p className="text-sm font-semibold text-primary">{item.label}</p>
                  <p className="mt-0.5 text-xs text-muted">{item.description}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-2">
              <Link href="/">
                <Button className="w-full">Explorer le catalogue</Button>
              </Link>
              <Link href="/auteur">
                <Button variant="secondary" className="w-full">
                  Biographie de {AUTHOR_NAME}
                </Button>
              </Link>
              <Link href="/contacter">
                <Button variant="ghost" className="w-full border border-border">
                  Nous contacter
                </Button>
              </Link>
            </div>
          </aside>

          <article className="min-w-0">
            <p className="text-lg leading-relaxed text-foreground sm:text-xl sm:leading-relaxed">
              {ABOUT.lead}
            </p>

            <div className="mt-10 space-y-8">
              {ABOUT.sections.map((section) => (
                <section
                  key={section.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7"
                >
                  <h2 className="font-serif text-xl font-semibold text-foreground">
                    {section.title}
                  </h2>
                  <div className="mt-4 space-y-3">
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="text-[15px] leading-relaxed text-muted"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <section className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                Informations pratiques
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {ABOUT.tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      tab.id === activeTab
                        ? "bg-primary text-white"
                        : "bg-background text-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-border bg-background/70 p-4 sm:p-5">
                <h3 className="font-semibold text-foreground">{activeTabContent.title}</h3>
                <div className="mt-3 space-y-3">
                  {activeTabContent.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-[15px] leading-relaxed text-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
