import { Logo } from "@/components/layout/Logo";
import {
  FOOTER_NAV,
  IGNITEX_CREDIT,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/brand";
import Link from "next/link";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-muted transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Logo heightClass="h-10 sm:h-11" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {SITE_DESCRIPTION}
            </p>
            <p className="mt-3 text-xs font-medium text-primary/90">{SITE_TAGLINE}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:col-span-1 lg:col-span-4">
            <FooterColumn title="Découvrir" links={FOOTER_NAV.decouvrir} />
            <FooterColumn title="Mon compte" links={FOOTER_NAV.compte} />
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
              Paiement
            </h3>
            <div className="mt-4 rounded-xl border border-border bg-background/60 p-4">
              <p className="text-sm leading-relaxed text-muted">
                Règlement sécurisé via{" "}
                <span className="font-medium text-foreground">Mobile Money</span>
              </p>
              <p className="mt-2 text-xs text-muted">MTN · Airtel · Congo-Brazzaville</p>
              <p className="mt-3 text-xs text-muted">Devise : XAF</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-brand-navy/30 bg-brand-navy text-[#f5f0eb] dark:border-primary/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="text-sm">
              © {year}{" "}
              <span className="font-semibold text-primary">{SITE_NAME}</span>
              <span className="text-[#f5f0eb]/70"> · Tous droits réservés</span>
            </p>
            <p className="text-xs text-[#f5f0eb]/60">République du Congo · Francophonie</p>
          </div>

          <p className="border-t border-white/10 pt-4 text-center text-xs leading-relaxed text-[#f5f0eb]/55 sm:text-[13px]">
            {IGNITEX_CREDIT}
          </p>
        </div>
      </div>
    </footer>
  );
}
