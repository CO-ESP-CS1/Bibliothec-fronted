const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);

function apiOrigin(): string | null {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return null;
  try {
    const url = new URL(base);
    return url.origin;
  } catch {
    return null;
  }
}

function clientOrigin(): string | null {
  if (typeof window === "undefined") return null;
  return window.location.origin;
}

/** Réécrit les URLs locales pour qu’elles soient joignables depuis le téléphone (même réseau). */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;

  const trimmed = url.trim();

  if (trimmed.startsWith("https://") && trimmed.includes("res.cloudinary.com")) {
    return trimmed;
  }

  const fallbackOrigin = apiOrigin() ?? clientOrigin();
  if (!fallbackOrigin) return trimmed;

  let fallback: URL;
  try {
    fallback = new URL(fallbackOrigin);
  } catch {
    return trimmed;
  }

  if (trimmed.startsWith("/")) {
    return `${fallback.origin}${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    if (LOCAL_HOSTS.has(parsed.hostname)) {
      parsed.hostname = fallback.hostname;
      parsed.port = fallback.port;
      parsed.protocol = fallback.protocol;
      return parsed.toString();
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}
