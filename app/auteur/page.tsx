import { AuthorProfile } from "@/components/author/AuthorProfile";
import { AUTHOR_NAME } from "@/lib/author";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: AUTHOR_NAME,
  description: `Parcours, formation et engagements de ${AUTHOR_NAME}, auteur fondateur des ouvrages SOLEIL D'AFRIK ÉDITIONS.`,
};

export default function AuteurPage() {
  return <AuthorProfile />;
}
