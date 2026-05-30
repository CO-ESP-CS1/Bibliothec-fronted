/** Numéro WhatsApp SOLEIL D'AFRIK EDITIONS (format international sans +). */
export const WHATSAPP_PHONE = "242066670502";

export function whatsAppPhysicalBookUrl(bookTitle: string): string {
  const message = [
    "Bonjour,",
    "",
    `Je souhaite obtenir la version physique du livre « ${bookTitle} ».`,
    "",
    "Merci de me contacter pour les modalités d'achat et de livraison.",
    "",
    "Cordialement.",
  ].join("\n");

  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
