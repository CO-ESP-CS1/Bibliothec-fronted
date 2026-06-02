"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { CONTACT_EMAILS, SITE_NAME } from "@/lib/brand";
import { buildContactMailto } from "@/lib/mailto";
import Link from "next/link";
import { FormEvent, useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactContent() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      setError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    if (!trimmedSubject) {
      setError("Veuillez indiquer l'objet de votre message.");
      return;
    }
    if (!trimmedMessage) {
      setError("Veuillez rédiger votre message.");
      return;
    }

    const mailto = buildContactMailto({
      to: CONTACT_EMAILS.company,
      fromEmail: trimmedEmail,
      subject: trimmedSubject,
      message: trimmedMessage,
    });

    window.location.href = mailto;
  }

  return (
    <div className="pb-16">
      <div className="border-b border-border bg-card/60">
        <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-12">
          <Link
            href="/a-propos"
            className="text-sm text-muted hover:text-primary transition-colors"
          >
            ← Retour à propos
          </Link>
          <h1 className="mt-4 font-serif text-3xl font-bold text-foreground">
            Nous contacter
          </h1>
          <p className="mt-2 text-muted leading-relaxed">
            Écrivez à {SITE_NAME}. En cliquant sur « Envoyer », votre application
            e-mail s&apos;ouvrira avec le message prérempli.
          </p>
          <p className="mt-2 text-sm text-muted">
            Destinataire :{" "}
            <a
              href={`mailto:${CONTACT_EMAILS.company}`}
              className="text-primary hover:underline"
            >
              {CONTACT_EMAILS.company}
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5"
        >
          <Input
            label="Votre e-mail"
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            required
          />

          <Input
            label="Objet"
            type="text"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Demande éditoriale, question générale…"
            required
          />

          <Textarea
            label="Message"
            name="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Votre message…"
            rows={8}
            required
          />

          {error && <Alert variant="error">{error}</Alert>}

          <Button type="submit" className="w-full">
            Envoyer
          </Button>

          <p className="text-xs text-center text-muted leading-relaxed">
            Aucun message n&apos;est envoyé automatiquement depuis le site : vous
            validez l&apos;envoi dans votre messagerie (Gmail, Outlook, Mail, etc.).
          </p>
        </form>
      </div>
    </div>
  );
}
