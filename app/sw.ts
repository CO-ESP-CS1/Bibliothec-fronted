/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { CacheFirst, ExpirationPlugin, NetworkOnly, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const pdfWorkerCache = new CacheFirst({
  cacheName: "pdf-worker",
  plugins: [
    new ExpirationPlugin({
      maxEntries: 2,
      maxAgeSeconds: 365 * 24 * 60 * 60,
      maxAgeFrom: "last-used",
    }),
  ],
});

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: {
    // /lecture/hors-ligne?livreId=… doit retrouver la page en cache.
    ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^livreId$/],
  },
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  runtimeCaching: [
    {
      matcher: ({ url: { pathname }, sameOrigin }) =>
        sameOrigin && pathname === "/pdf.worker.min.mjs",
      handler: pdfWorkerCache,
    },
    {
      matcher: ({ url }) => url.hostname === "res.cloudinary.com",
      handler: new NetworkOnly(),
    },
    ...defaultCache,
  ],
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();