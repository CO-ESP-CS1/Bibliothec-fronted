import { isPdfBuffer } from "./pdf-url";

function isSignedCloudinaryUrl(url: string): boolean {
  return url.includes("res.cloudinary.com") && url.includes("/authenticated/");
}

/** Télécharge le PDF (API Bibliothèc ou URL signée Cloudinary). */
export async function fetchPdfBuffer(
  url: string,
  options?: { token?: string; format?: string },
): Promise<ArrayBuffer> {
  const format = options?.format ?? "PDF";
  const headers: HeadersInit = {};
  if (options?.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    mode: "cors",
    credentials: "omit",
    headers,
  });
  if (!res.ok) {
    throw new Error("Impossible de charger le livre. Réessayez dans un instant.");
  }

  const buffer = await res.arrayBuffer();
  if (format === "PDF" && !isPdfBuffer(buffer)) {
    throw new Error("Ce livre ne peut pas être affiché. Contactez-nous si le problème persiste.");
  }
  return buffer;
}

/** @deprecated Utiliser fetchPdfBuffer avec l’URL API /lecture/fichier/:token */
export function cloudinaryPdfCandidates(lectureUrl: string): string[] {
  if (isSignedCloudinaryUrl(lectureUrl)) {
    return [lectureUrl];
  }
  return [lectureUrl];
}
