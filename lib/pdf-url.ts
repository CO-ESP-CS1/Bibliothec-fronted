/** Ajoute .pdf au chemin Cloudinary pour un Content-Type correct (sans casser la query signée). */
export function withPdfExtension(url: string): string {
  try {
    const parsed = new URL(url);
    if (/\.pdf$/i.test(parsed.pathname)) return url;
    parsed.pathname = `${parsed.pathname}.pdf`;
    return parsed.toString();
  } catch {
    return /\.pdf(\?|$)/i.test(url) ? url : `${url.replace(/\/?$/, "")}.pdf`;
  }
}

export function isPdfBuffer(buffer: ArrayBuffer): boolean {
  const h = new Uint8Array(buffer, 0, 4);
  return h[0] === 0x25 && h[1] === 0x50 && h[2] === 0x44 && h[3] === 0x46;
}
