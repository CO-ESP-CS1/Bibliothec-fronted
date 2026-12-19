/** Cloudinary stocke les PDF en resource_type raw (sans extension dans l’URL). */
export function isPreuvePdf(url: string): boolean {
  // upload = anciennes preuves publiques ; authenticated = preuves privées (URL signée)
  return /\/raw\/(upload|authenticated)\//i.test(url);
}

/**
 * URL utilisable pour afficher/télécharger la preuve.
 * Cloudinary renvoie 404 si on ajoute .pdf au chemin — on retire donc ce suffixe
 * éventuel (URLs enregistrées par erreur ou anciennes tentatives).
 */
export function preuveViewUrl(url: string): string {
  if (!isPreuvePdf(url)) return url;
  try {
    const parsed = new URL(url);
    if (/\.pdf$/i.test(parsed.pathname)) {
      parsed.pathname = parsed.pathname.replace(/\.pdf$/i, "");
      return parsed.toString();
    }
    return url;
  } catch {
    return url.replace(/\.pdf(\?|$)/i, "$1");
  }
}

export function preuveDownloadFilename(label: string, isPdf: boolean): string {
  const base = label.toLowerCase().replace(/\s+/g, "-");
  return isPdf ? `${base}.pdf` : `${base}.jpg`;
}

/** Télécharge la preuve PDF et ouvre le lecteur natif (nom de fichier .pdf correct). */
export async function openPreuveOnDevice(
  url: string,
  filename: string,
): Promise<void> {
  const viewUrl = preuveViewUrl(url);
  const res = await fetch(viewUrl, { mode: "cors", credentials: "omit" });
  if (!res.ok) {
    throw new Error(`Impossible de récupérer le fichier (HTTP ${res.status})`);
  }
  const blob = new Blob([await res.arrayBuffer()], {
    type: isPreuvePdf(url) ? "application/pdf" : res.headers.get("content-type") ?? "application/octet-stream",
  });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = filename;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}
