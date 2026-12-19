import { createSerwistRoute } from "@serwist/turbopack";

const revision = crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    // Pages indispensables sans connexion : sans elles, Ma bibliothèque et le
    // lecteur ne s'ouvrent pas hors ligne.
    additionalPrecacheEntries: [
      { url: "/~offline", revision },
      { url: "/bibliotheque", revision },
      { url: "/lecture/hors-ligne", revision },
    ],
    swSrc: "app/sw.ts",
    useNativeEsbuild: true,
  });
