import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

/** IP / hôte autorisé pour le dev depuis le téléphone (fonts, HMR, etc.) */
function getAllowedDevOrigins(): string[] {
  const origins = new Set<string>();

  if (process.env.DEV_LAN_IP) {
    origins.add(process.env.DEV_LAN_IP);
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const host = new URL(apiUrl).hostname;
      if (host && host !== "localhost" && host !== "127.0.0.1") {
        origins.add(host);
      }
    } catch {
      /* ignore */
    }
  }

  return [...origins];
}

const allowedDevOrigins = getAllowedDevOrigins();

const nextConfig: NextConfig = {
  transpilePackages: ["react-pdf", "pdfjs-dist"],
  ...(allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
};

export default withSerwist(nextConfig);
