"use client";

import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useOnlineStatus } from "@/lib/use-online-status";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/Button";
import { ConfirmModal } from "../ui/ConfirmModal";
import { NotificationBell } from "./NotificationBell";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/auteur", label: "Auteur" },
  { href: "/bibliotheque", label: "Ma bibliothèque", auth: true },
  { href: "/paiements-en-attente", label: "Paiements en attente", auth: true },
];

function isNavLinkActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const { user, loading, logout, isAdmin } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  function confirmLogout() {
    logout();
    setLogoutConfirmOpen(false);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-primary/15 bg-card/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Logo />

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              if (link.auth && !user) return null;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isNavLinkActive(link.href, pathname)
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:text-foreground hover:bg-background",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href="/admin"
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-brand-navy/10 text-brand-navy dark:bg-brand-sun/15 dark:text-brand-sun"
                    : "text-muted hover:text-foreground",
                )}
              >
                Administration
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-background text-muted hover:text-foreground transition-colors"
              onClick={toggleTheme}
              aria-label="Changer le thème"
            >
              {theme === "light" ? (
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
              ) : (
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
              )}
            </button>
            {loading ? (
              <div className="size-8 rounded-full bg-border animate-pulse" />
            ) : user ? (
              <>
                <NotificationBell />
                {!isOnline && (
                  <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-200">
                    Hors ligne
                  </span>
                )}
                <Link
                  href="/profil"
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  {user.prenom} {user.nom}
                </Link>
                <Button variant="ghost" size="sm" onClick={() => setLogoutConfirmOpen(true)}>
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Link href="/connexion">
                  <Button variant="ghost" size="sm">
                    Connexion
                  </Button>
                </Link>
                <Link href="/inscription">
                  <Button size="sm">S&apos;inscrire</Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            {user && <NotificationBell />}
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-background text-muted hover:text-foreground transition-colors"
              onClick={toggleTheme}
              aria-label="Changer le thème"
            >
              {theme === "light" ? (
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
              ) : (
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-background"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="md:hidden pb-4 flex flex-col gap-1 animate-fade-in">
            {navLinks.map((link) => {
              if (link.auth && !user) return null;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                    isNavLinkActive(link.href, pathname)
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:text-foreground hover:bg-background",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-brand-navy/10 text-brand-navy dark:bg-brand-sun/15 dark:text-brand-sun"
                    : "text-muted hover:text-foreground hover:bg-background",
                )}
              >
                Administration
              </Link>
            )}
            <hr className="border-border my-2" />
            {user ? (
              <>
                <Link
                  href="/notifications"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "px-4 py-3 text-sm flex items-center gap-2 rounded-lg transition-colors",
                    isNavLinkActive("/notifications", pathname)
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted hover:text-foreground hover:bg-background",
                  )}
                >
                  Notifications
                </Link>
                <Link
                  href="/profil"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "px-4 py-3 text-sm rounded-lg transition-colors",
                    isNavLinkActive("/profil", pathname)
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted hover:text-foreground hover:bg-background",
                  )}
                >
                  Mon profil
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setLogoutConfirmOpen(true);
                  }}
                  className="px-4 py-3 text-sm text-left text-red-600"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link href="/connexion" onClick={() => setMenuOpen(false)} className="px-4 py-3 text-sm">Connexion</Link>
                <Link href="/inscription" onClick={() => setMenuOpen(false)} className="px-4 py-3 text-sm font-medium text-primary">S&apos;inscrire</Link>
              </>
            )}
          </nav>
        )}
      </div>

      <ConfirmModal
        open={logoutConfirmOpen}
        title="Se déconnecter ?"
        description="Vous devrez vous reconnecter pour accéder à votre bibliothèque et à vos achats."
        confirmLabel="Se déconnecter"
        cancelLabel="Annuler"
        variant="danger"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />

    </header>
  );
}
