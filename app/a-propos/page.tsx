import { AboutContent } from "@/components/about/AboutContent";
import { AUTHOR_NAME } from "@/lib/author";
import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "À propos",
  description: `Découvrez ${SITE_NAME}, maison d'édition numérique des ouvrages de ${AUTHOR_NAME} au Congo-Brazzaville.`,
};

export default function AProposPage() {
  return <AboutContent />;
}
