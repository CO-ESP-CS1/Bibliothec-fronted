import { ContactContent } from "@/components/contact/ContactContent";
import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nous contacter",
  description: `Contactez ${SITE_NAME} par e-mail pour vos questions éditoriales, commerciales ou générales.`,
};

export default function ContacterPage() {
  return <ContactContent />;
}
